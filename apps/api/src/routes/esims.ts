import { Elysia, t } from "elysia";
import { prisma } from "@birdsim/db";
import type { ApiResponse } from "@birdsim/types";

export const esimsRoutes = new Elysia({ prefix: "/esims" })
  .get("/", async (): Promise<ApiResponse> => {
    try {
      const esims = await prisma.eSim.findMany({
        include: {
          order: {
            include: {
              plan: true,
            },
          },
        },
      });
      return { success: true, data: esims };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Database fetch failed",
        },
      };
    }
  })
  .post(
    "/",
    async ({ body }): Promise<ApiResponse> => {
      try {
        const eSIM = await prisma.eSim.create({
          data: {
            iccid: body.iccid,
            userId: body.userId,
            orderId: body.orderId,
            activationStatus: "PENDING",
          },
        });
        return { success: true, data: eSIM };
      } catch (error) {
        return {
          success: false,
          error: {
            code: "DB_ERROR",
            message: error instanceof Error ? error.message : "Failed to provision eSIM",
          },
        };
      }
    },
    {
      body: t.Object({
        iccid: t.String(),
        userId: t.String(),
        orderId: t.String(),
      }),
    },
  );
