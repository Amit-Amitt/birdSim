import { NextResponse } from "next/server";
import { prisma } from "@birdsim/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("orderId");

    if (!orderId) {
      return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        esims: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const eSim = order.esims[0] || null;

    return NextResponse.json({
      status: order.status,
      paymentStatus: order.paymentStatus,
      verified: order.status === "COMPLETED" && order.paymentStatus === "PAID",
      eSim: eSim
        ? {
            iccid: eSim.iccid,
            qrCodeUrl: eSim.qrCodeUrl,
            activationCode: eSim.activationCode,
          }
        : null,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
