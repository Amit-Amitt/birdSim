import { NextResponse } from "next/server";
import { auth } from "~/auth";
import { prisma } from "@birdsim/db";
import Razorpay from "razorpay";

export async function POST(req: Request) {
  try {
    // 1. Authenticate user
    const session = await auth();
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized: Please log in to complete purchase." }, { status: 401 });
    }

    // 2. Parse and validate Plan ID
    const body = await req.json().catch(() => ({}));
    const planId = body.planId;

    if (!planId) {
      return NextResponse.json({ error: "Bad Request: Missing planId" }, { status: 400 });
    }

    const plan = await prisma.plan.findUnique({
      where: { id: planId, isActive: true },
    });

    if (!plan) {
      return NextResponse.json({ error: "Not Found: The selected plan was not found." }, { status: 404 });
    }

    // 3. Create unique Order Number
    const orderNumber = `BS-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // 4. Record Pending Order
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: session.user.id,
        planId: plan.id,
        totalAmount: plan.price,
        currency: plan.currency,
        status: "PENDING",
        paymentStatus: "UNPAID",
      },
    });

    // 5. Initialize Razorpay Client
    const keyId = process.env.RAZORPAY_KEY_ID || "rzp_test_birdsim12345";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "birdsimsecretkey12345";
    const isMockKey = keyId.startsWith("rzp_test_birdsim") || keySecret === "birdsimsecretkey12345";

    let razorpayOrderId = `order_mock_${Date.now()}`;

    if (!isMockKey) {
      try {
        const razorpay = new Razorpay({
          key_id: keyId,
          key_secret: keySecret,
        });

        // 6. Create Razorpay Order
        const razorpayOrder = await razorpay.orders.create({
          amount: plan.price,
          currency: plan.currency,
          receipt: orderNumber,
          notes: {
            orderId: order.id,
            userId: session.user.id,
            planId: plan.id,
          },
        });
        razorpayOrderId = razorpayOrder.id;
      } catch (razorpayError) {
        console.warn("Razorpay API failed, falling back to mock order ID:", razorpayError);
      }
    }

    // 7. Update order with Razorpay Order ID
    await prisma.order.update({
      where: { id: order.id },
      data: {
        razorpayOrderId,
      },
    });

    return NextResponse.json({
      success: true,
      key: keyId,
      amount: plan.price,
      currency: plan.currency,
      razorpayOrderId,
      orderId: order.id,
      isMock: isMockKey || razorpayOrderId.startsWith("order_mock_"),
    });
  } catch (error) {
    console.error("Checkout route error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
