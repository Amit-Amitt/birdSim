"use server";

import { prisma, PlanType } from "@birdsim/db";
import { revalidatePath } from "next/cache";
import { auth } from "~/auth";

// Middleware helper to verify caller is admin
async function verifyAdmin() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized: Admin privilege required");
  }
  return session.user;
}

export async function toggleSuspendUser(userId: string) {
  try {
    const admin = await verifyAdmin();
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return { error: "User not found" };

    const isSuspended = user.name?.startsWith("[SUSPENDED]");
    const newName = isSuspended
      ? user.name?.replace("[SUSPENDED] ", "")
      : `[SUSPENDED] ${user.name || "User"}`;

    await prisma.user.update({
      where: { id: userId },
      data: { name: newName },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: isSuspended ? "USER_UNSUSPEND" : "USER_SUSPEND",
        targetId: userId,
        targetType: "User",
        payload: { userId, suspended: !isSuspended },
      },
    });

    revalidatePath("/admin/customers");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: err instanceof Error ? err.message : "Failed to toggle user suspension" };
  }
}

export async function deletePlan(planId: string) {
  try {
    const admin = await verifyAdmin();
    await prisma.plan.update({
      where: { id: planId },
      data: { isActive: false },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "PLAN_DELETE",
        targetId: planId,
        targetType: "Plan",
        payload: { planId },
      },
    });

    revalidatePath("/admin/plans");
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: err instanceof Error ? err.message : "Failed to delete plan" };
  }
}

export async function createPlan(data: {
  name: string;
  slug: string;
  description?: string;
  dataAmount: number; // in MB
  validityDays: number;
  price: number; // in cents
  currency?: string;
  providerId: string;
  countryId?: string;
  regionId?: string;
  planType: string;
  networkType?: string;
  activationType?: string;
  isPopular?: boolean;
  isFeatured?: boolean;
}) {
  try {
    const admin = await verifyAdmin();

    const plan = await prisma.plan.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        dataAmount: data.dataAmount,
        validityDays: data.validityDays,
        price: data.price,
        currency: data.currency || "USD",
        providerId: data.providerId || "esim-go",
        countryId: data.countryId || null,
        regionId: data.regionId || null,
        planType: data.planType as PlanType,
        networkType: data.networkType || "5G",
        activationType: data.activationType || "INSTANT",
        isPopular: data.isPopular || false,
        isFeatured: data.isFeatured || false,
        isActive: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "PLAN_CREATE",
        targetId: plan.id,
        targetType: "Plan",
        payload: { planId: plan.id },
      },
    });

    revalidatePath("/admin/plans");
    revalidatePath("/");
    return { success: true, plan };
  } catch (err) {
    console.error(err);
    return { error: err instanceof Error ? err.message : "Failed to create plan" };
  }
}

export async function updatePlan(
  id: string,
  data: {
    name?: string;
    slug?: string;
    description?: string | null;
    dataAmount?: number;
    validityDays?: number;
    price?: number;
    currency?: string;
    providerId?: string;
    countryId?: string | null;
    regionId?: string | null;
    planType?: string;
    networkType?: string;
    activationType?: string;
    coverageDescription?: string | null;
    isPopular?: boolean;
    isFeatured?: boolean;
    isActive?: boolean;
  }
) {
  try {
    const admin = await verifyAdmin();

    const plan = await prisma.plan.update({
      where: { id },
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        dataAmount: data.dataAmount,
        validityDays: data.validityDays,
        price: data.price,
        currency: data.currency,
        providerId: data.providerId,
        countryId: data.countryId,
        regionId: data.regionId,
        planType: data.planType ? (data.planType as PlanType) : undefined,
        networkType: data.networkType,
        activationType: data.activationType,
        coverageDescription: data.coverageDescription,
        isPopular: data.isPopular,
        isFeatured: data.isFeatured,
        isActive: data.isActive,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "PLAN_UPDATE",
        targetId: id,
        targetType: "Plan",
        payload: { planId: id },
      },
    });

    revalidatePath("/admin/plans");
    revalidatePath("/");
    return { success: true, plan };
  } catch (err) {
    console.error(err);
    return { error: err instanceof Error ? err.message : "Failed to update plan" };
  }
}

export async function refundOrder(orderId: string, reason: string) {
  try {
    const admin = await verifyAdmin();

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) return { error: "Order not found" };
    if (order.paymentStatus === "REFUNDED") return { error: "Order is already refunded" };

    await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: "REFUNDED",
        status: "CANCELLED",
      },
    });

    await prisma.transaction.create({
      data: {
        userId: order.userId,
        orderId: order.id,
        provider: "RAZORPAY",
        amount: order.totalAmount,
        currency: order.currency,
        transactionType: "REFUND",
        status: "SUCCESS",
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "ORDER_REFUND",
        targetId: orderId,
        targetType: "Order",
        payload: { orderId, reason, amount: order.totalAmount },
      },
    });

    revalidatePath("/admin/orders");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: err instanceof Error ? err.message : "Failed to process refund" };
  }
}

export async function createCountry(data: {
  name: string;
  isoCode: string;
  slug: string;
  flag?: string;
  description?: string;
  heroImage?: string;
  isActive?: boolean;
}) {
  try {
    const admin = await verifyAdmin();

    const country = await prisma.country.create({
      data: {
        name: data.name,
        isoCode: data.isoCode,
        slug: data.slug,
        flag: data.flag || null,
        description: data.description || null,
        heroImage: data.heroImage || null,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "COUNTRY_CREATE",
        targetId: country.id,
        targetType: "Country",
        payload: { countryId: country.id },
      },
    });

    revalidatePath("/admin/countries");
    revalidatePath("/");
    return { success: true, country };
  } catch (err) {
    console.error(err);
    return { error: err instanceof Error ? err.message : "Failed to create country" };
  }
}

export async function updateCountry(
  id: string,
  data: {
    name?: string;
    isoCode?: string;
    slug?: string;
    flag?: string | null;
    description?: string | null;
    heroImage?: string | null;
    isActive?: boolean;
  }
) {
  try {
    const admin = await verifyAdmin();

    const country = await prisma.country.update({
      where: { id },
      data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "COUNTRY_UPDATE",
        targetId: id,
        targetType: "Country",
        payload: { countryId: id },
      },
    });

    revalidatePath("/admin/countries");
    revalidatePath("/");
    return { success: true, country };
  } catch (err) {
    console.error(err);
    return { error: err instanceof Error ? err.message : "Failed to update country" };
  }
}

export async function deleteCountry(id: string) {
  try {
    const admin = await verifyAdmin();

    await prisma.country.delete({
      where: { id },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "COUNTRY_DELETE",
        targetId: id,
        targetType: "Country",
        payload: { countryId: id },
      },
    });

    revalidatePath("/admin/countries");
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: err instanceof Error ? err.message : "Failed to delete country" };
  }
}

export async function createRegion(data: {
  name: string;
  slug: string;
  description?: string;
  isActive?: boolean;
}) {
  try {
    const admin = await verifyAdmin();

    const region = await prisma.region.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "REGION_CREATE",
        targetId: region.id,
        targetType: "Region",
        payload: { regionId: region.id },
      },
    });

    revalidatePath("/admin/regions");
    revalidatePath("/");
    return { success: true, region };
  } catch (err) {
    console.error(err);
    return { error: err instanceof Error ? err.message : "Failed to create region" };
  }
}

export async function updateRegion(
  id: string,
  data: {
    name?: string;
    slug?: string;
    description?: string | null;
    isActive?: boolean;
  }
) {
  try {
    const admin = await verifyAdmin();

    const region = await prisma.region.update({
      where: { id },
      data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "REGION_UPDATE",
        targetId: id,
        targetType: "Region",
        payload: { regionId: id },
      },
    });

    revalidatePath("/admin/regions");
    revalidatePath("/");
    return { success: true, region };
  } catch (err) {
    console.error(err);
    return { error: err instanceof Error ? err.message : "Failed to update region" };
  }
}

export async function deleteRegion(id: string) {
  try {
    const admin = await verifyAdmin();

    await prisma.region.delete({
      where: { id },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "REGION_DELETE",
        targetId: id,
        targetType: "Region",
        payload: { regionId: id },
      },
    });

    revalidatePath("/admin/regions");
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: err instanceof Error ? err.message : "Failed to delete region" };
  }
}
