import { Elysia } from "elysia";
import { prisma } from "@birdsim/db";
import crypto from "crypto";
import type { ApiResponse } from "@birdsim/types";

export const webhooksRoutes = new Elysia({ prefix: "/webhooks" }).post(
  "/razorpay",
  async ({ request, set }): Promise<ApiResponse | string> => {
    const signature = request.headers.get("x-razorpay-signature");
    if (!signature) {
      set.status = 400;
      return "Missing x-razorpay-signature header";
    }

    let bodyText = "";
    try {
      bodyText = await request.text();
    } catch (err) {
      set.status = 400;
      return "Failed to read request body";
    }

    // Verify webhook signature
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || "birdsimwebhooksecret12345";
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(bodyText)
      .digest("hex");

    if (expectedSignature !== signature) {
      set.status = 400;
      return "Webhook signature verification failed";
    }

    try {
      const payload = JSON.parse(bodyText);

      // Handle order.paid event
      if (payload.event === "order.paid") {
        const orderEntity = payload.payload?.order?.entity;
        const paymentEntity = payload.payload?.payment?.entity;

        if (!orderEntity) {
          set.status = 400;
          return "Missing order entity in payload";
        }

        const razorpayOrderId = orderEntity.id;
        const receipt = orderEntity.receipt;
        const razorpayPaymentId = paymentEntity?.id || "mock_payment_id";

        // Look up by Razorpay Order ID or Order Number
        const order = await prisma.order.findFirst({
          where: {
            OR: [
              { razorpayOrderId },
              { orderNumber: receipt }
            ]
          },
          include: { esims: true },
        });

        if (order) {
          // If not already processed, process it
          if (order.status !== "COMPLETED" || order.paymentStatus !== "PAID") {
            // Update Order Status
            await prisma.order.update({
              where: { id: order.id },
              data: {
                status: "COMPLETED",
                paymentStatus: "PAID",
                razorpayOrderId: razorpayOrderId,
                razorpayPaymentId: razorpayPaymentId,
                razorpaySignature: signature,
              },
            });

            // Log Transaction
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

            // Provision eSIM (stub/mock)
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
          }
        }
      }
    } catch (err) {
      console.error("Failed to process webhook:", err);
      set.status = 500;
      return `Webhook handling error: ${err instanceof Error ? err.message : "Unknown error"}`;
    }

    return { success: true };
  },
);
