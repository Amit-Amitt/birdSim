import { Elysia, t } from "elysia";
import { prisma } from "@birdsim/db";
import { authPlugin } from "../plugins/auth.plugin";
import Razorpay from "razorpay";
import crypto from "crypto";
import type { ApiResponse } from "@birdsim/types";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_birdsim12345",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "birdsimsecretkey12345",
});

async function handleCheckoutSession(planId: string, authenticate: () => Promise<any>): Promise<ApiResponse> {
  try {
    const userContext = await authenticate();

    // 1. Find Plan details
    const plan = await prisma.plan.findUnique({
      where: { id: planId, isActive: true },
    });

    if (!plan) {
      return {
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "Selected plan was not found or is currently inactive.",
        },
      };
    }

    // 2. Build unique Order Number
    const orderNumber = `BS-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // 3. Create Pending Order record
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: userContext.id,
        planId: plan.id,
        totalAmount: plan.price,
        currency: plan.currency,
        status: "PENDING",
        paymentStatus: "UNPAID",
      },
    });

    // 4. Create Razorpay Order
    const razorpayOrder = await razorpay.orders.create({
      amount: plan.price,
      currency: plan.currency,
      receipt: orderNumber,
      notes: {
        orderId: order.id,
        userId: userContext.id,
        planId: plan.id,
      },
    });

    // 5. Update Order record with Razorpay Order ID
    await prisma.order.update({
      where: { id: order.id },
      data: {
        razorpayOrderId: razorpayOrder.id,
      },
    });

    return {
      success: true,
      data: {
        key: process.env.RAZORPAY_KEY_ID || "rzp_test_birdsim12345",
        amount: plan.price,
        currency: plan.currency,
        razorpayOrderId: razorpayOrder.id,
        orderId: order.id,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: {
        code: "CHECKOUT_ERROR",
        message: error instanceof Error ? error.message : "Checkout initialization failed",
      },
    };
  }
}

export const checkoutRoutes = new Elysia({ prefix: "/checkout" })
  .use(authPlugin)
  .post(
    "/session",
    async ({ body, authenticate }): Promise<ApiResponse> => {
      return handleCheckoutSession(body.planId, authenticate);
    },
    {
      body: t.Object({
        planId: t.String(),
      }),
    }
  )
  .post(
    "/",
    async ({ body, authenticate }): Promise<ApiResponse> => {
      return handleCheckoutSession(body.planId, authenticate);
    },
    {
      body: t.Object({
        planId: t.String(),
      }),
    }
  )
  .post(
    "/verify",
    async ({ body, authenticate, set }): Promise<ApiResponse> => {
      try {
        const userContext = await authenticate();
        const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = body;

        // Verify signature
        const secret = process.env.RAZORPAY_KEY_SECRET || "birdsimsecretkey12345";
        const generatedSignature = crypto
          .createHmac("sha256", secret)
          .update(`${razorpayOrderId}|${razorpayPaymentId}`)
          .digest("hex");

        if (generatedSignature !== razorpaySignature) {
          set.status = 400;
          return { success: false, error: { code: "SIGNATURE_INVALID", message: "Signature verification failed" } };
        }

        const order = await prisma.order.findUnique({
          where: { id: orderId },
          include: { esims: true }
        });

        if (!order || order.userId !== userContext.id) {
          set.status = 404;
          return { success: false, error: { code: "NOT_FOUND", message: "Order not found" } };
        }

        if (order.status === "COMPLETED" && order.paymentStatus === "PAID") {
          return { success: true };
        }

        await prisma.order.update({
          where: { id: order.id },
          data: {
            status: "COMPLETED",
            paymentStatus: "PAID",
            razorpayPaymentId,
            razorpaySignature,
          },
        });

        await prisma.transaction.create({
          data: {
            userId: order.userId,
            orderId: order.id,
            provider: "RAZORPAY",
            amount: order.totalAmount,
            currency: order.currency,
            transactionType: "PAYMENT",
            status: "SUCCESS",
          },
        });

        if (order.esims.length === 0) {
          await prisma.eSim.create({
            data: {
              orderId: order.id,
              userId: order.userId,
              iccid: `890490320000${Math.floor(10000000 + Math.random() * 90000000)}`,
              qrCodeUrl:
                "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=LPA:1$rsp.truphone.com$BIRDSIM-PROVISION-CODE",
              activationCode: "LPA:1$rsp.truphone.com$BIRDSIM-PROVISION-CODE",
              activationStatus: "ACTIVE",
            },
          });
        }

        return { success: true };
      } catch (error) {
        return {
          success: false,
          error: {
            code: "VERIFICATION_FAILED",
            message: error instanceof Error ? error.message : "Payment verification failed",
          },
        };
      }
    },
    {
      body: t.Object({
        orderId: t.String(),
        razorpayPaymentId: t.String(),
        razorpayOrderId: t.String(),
        razorpaySignature: t.String(),
      }),
    }
  );
