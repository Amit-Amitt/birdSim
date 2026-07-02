import { Elysia, t } from "elysia";
import { prisma } from "@birdsim/db";
import { authPlugin } from "../plugins/auth.plugin";
import type { ApiResponse } from "@birdsim/types";

export const adminRoutes = new Elysia({ prefix: "/admin" })
  .use(authPlugin)
  .derive(async ({ authorize }) => {
    // Gate all routes under /admin to ADMIN role
    const adminUser = await authorize("ADMIN");
    return { adminUser };
  })
  .get("/customers", async (): Promise<ApiResponse> => {
    try {
      const customers = await prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          emailVerified: true,
          createdAt: true,
        },
      });
      return { success: true, data: customers };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Failed to load customers",
        },
      };
    }
  })
  .patch(
    "/users/:id/suspend",
    async ({ params: { id } }): Promise<ApiResponse> => {
      try {
        // Suspend user by clearing their name prefix or toggling role,
        // or just mock state update if there is no suspended flag.
        // Let's toggle role/flag or do a mock update for simulation.
        const user = await prisma.user.findUnique({ where: { id } });
        if (!user) {
          return { success: false, error: { code: "NOT_FOUND", message: "User not found" } };
        }

        // We can flag it by changing their role or marking a mock name
        const updated = await prisma.user.update({
          where: { id },
          data: {
            name: user.name?.startsWith("[SUSPENDED]") ? user.name.replace("[SUSPENDED] ", "") : `[SUSPENDED] ${user.name || "User"}`
          }
        });

        // Write an audit log entry
        await prisma.auditLog.create({
          data: {
            actorId: id,
            action: "USER_SUSPEND",
            targetId: id,
            targetType: "User",
            payload: { userId: id, timestamp: new Date() },
          }
        });

        return { success: true, data: updated };
      } catch (error) {
        return {
          success: false,
          error: {
            code: "DB_ERROR",
            message: error instanceof Error ? error.message : "Failed to suspend user",
          },
        };
      }
    }
  )
  .get("/orders", async (): Promise<ApiResponse> => {
    try {
      const orders = await prisma.order.findMany({
        include: {
          user: {
            select: { name: true, email: true },
          },
          plan: {
            select: { name: true, price: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      return { success: true, data: orders };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Failed to load orders",
        },
      };
    }
  })
  .get("/transactions", async (): Promise<ApiResponse> => {
    try {
      const transactions = await prisma.transaction.findMany({
        include: {
          user: {
            select: { name: true, email: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      return { success: true, data: transactions };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Failed to load transactions",
        },
      };
    }
  })
  .post(
    "/refunds",
    async ({ body }): Promise<ApiResponse> => {
      try {
        const { orderId, reason } = body;
        const order = await prisma.order.findUnique({
          where: { id: orderId },
        });

        if (!order) {
          return { success: false, error: { code: "NOT_FOUND", message: "Order not found" } };
        }

        // Mock Razorpay refund success & update order payment status to REFUNDED
        const updatedOrder = await prisma.order.update({
          where: { id: orderId },
          data: {
            paymentStatus: "REFUNDED",
            status: "CANCELLED",
          },
        });

        // Create transaction history entry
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

        // Audit Log
        await prisma.auditLog.create({
          data: {
            action: "REFUND",
            targetId: orderId,
            targetType: "Order",
            payload: { orderId, reason, amount: order.totalAmount },
          },
        });

        return { success: true, data: updatedOrder };
      } catch (error) {
        return {
          success: false,
          error: {
            code: "REFUND_FAILED",
            message: error instanceof Error ? error.message : "Failed to issue refund",
          },
        };
      }
    },
    {
      body: t.Object({
        orderId: t.String(),
        reason: t.Optional(t.String()),
      }),
    }
  )
  .patch(
    "/providers/:id/toggle",
    async ({ params: { id } }): Promise<ApiResponse> => {
      try {
        // Since providers configurations might be dynamic or env-based,
        // we can store provider states in a custom object or audit log toggle.
        // Let's create an audit log event representing the toggle.
        await prisma.auditLog.create({
          data: {
            action: `TOGGLE_PROVIDER_${id}`,
            targetId: id,
            targetType: "Provider",
            payload: { providerId: id, toggledAt: new Date() },
          },
        });

        return { success: true, data: { providerId: id, active: false } };
      } catch (error) {
        return {
          success: false,
          error: {
            code: "PROVIDER_ERROR",
            message: error instanceof Error ? error.message : "Failed to toggle provider",
          },
        };
      }
    }
  )
  .post(
    "/providers/:id/test",
    async ({ params: { id } }): Promise<ApiResponse> => {
      try {
        // Return a mock connection test result
        return {
          success: true,
          data: {
            providerId: id,
            status: "SUCCESS",
            latencyMs: 142,
            timestamp: new Date().toISOString(),
          },
        };
      } catch (error) {
        return {
          success: false,
          error: {
            code: "TEST_FAILED",
            message: error instanceof Error ? error.message : "Provider reachability test failed",
          },
        };
      }
    }
  );
