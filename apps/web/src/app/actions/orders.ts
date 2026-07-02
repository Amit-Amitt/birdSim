"use server";

import { prisma } from "@birdsim/db";
import { revalidatePath } from "next/cache";
import { auth } from "~/auth";

async function verifyUser() {
  const session = await auth();
  if (!session || !session.user || !session.user.id) {
    throw new Error("Unauthorized: Please log in");
  }
  return session.user;
}

export async function cancelPendingOrder(orderId: string) {
  try {
    const user = await verifyUser();

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return { error: "Order not found" };
    }

    if (order.userId !== user.id) {
      return { error: "Unauthorized: You do not own this order" };
    }

    if (order.status !== "PENDING") {
      return { error: "Only PENDING orders can be cancelled." };
    }

    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: "CANCELLED",
      },
    });

    revalidatePath("/dashboard/orders");
    revalidatePath(`/dashboard/orders/${orderId}`);
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: err instanceof Error ? err.message : "Failed to cancel order" };
  }
}
