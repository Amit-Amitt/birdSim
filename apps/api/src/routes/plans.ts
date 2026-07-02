import { Elysia, t } from "elysia";
import { PlanRepository } from "../repositories/plan.repository";
import { PlanType } from "@birdsim/db";
import type { ApiResponse } from "@birdsim/types";

export const plansRoutes = new Elysia({ prefix: "/plans" })
  .get("/", async (): Promise<ApiResponse> => {
    try {
      const plans = await PlanRepository.getAll(true);
      return { success: true, data: plans };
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
  .get("/:slug", async ({ params: { slug } }): Promise<ApiResponse> => {
    try {
      const plan = await PlanRepository.getBySlug(slug);
      if (!plan) {
        return {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: `Plan with slug '${slug}' not found`,
          },
        };
      }
      return { success: true, data: plan };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Failed to load plan details",
        },
      };
    }
  })
  .post(
    "/",
    async ({ body }): Promise<ApiResponse> => {
      try {
        const plan = await PlanRepository.create({
          ...body,
          planType: body.planType as PlanType,
        });
        return { success: true, data: plan };
      } catch (error) {
        return {
          success: false,
          error: {
            code: "DB_ERROR",
            message: error instanceof Error ? error.message : "Failed to create plan",
          },
        };
      }
    },
    {
      body: t.Object({
        name: t.String(),
        slug: t.String(),
        description: t.Optional(t.String()),
        planType: t.String(),
        dataAmount: t.Integer(),
        dataUnit: t.Optional(t.String()),
        validityDays: t.Integer(),
        networkType: t.Optional(t.String()),
        price: t.Integer(),
        currency: t.Optional(t.String()),
        providerId: t.String(),
        activationType: t.Optional(t.String()),
        coverageDescription: t.Optional(t.String()),
        isPopular: t.Optional(t.Boolean()),
        isFeatured: t.Optional(t.Boolean()),
        isActive: t.Optional(t.Boolean()),
        countryId: t.Optional(t.Nullable(t.String())),
        regionId: t.Optional(t.Nullable(t.String())),
      }),
    }
  )
  .patch(
    "/:id",
    async ({ params: { id }, body }): Promise<ApiResponse> => {
      try {
        const plan = await PlanRepository.update(id, {
          ...body,
          planType: body.planType ? (body.planType as PlanType) : undefined,
        });
        return { success: true, data: plan };
      } catch (error) {
        return {
          success: false,
          error: {
            code: "DB_ERROR",
            message: error instanceof Error ? error.message : "Failed to update plan",
          },
        };
      }
    },
    {
      body: t.Partial(
        t.Object({
          name: t.String(),
          slug: t.String(),
          description: t.Nullable(t.String()),
          planType: t.String(),
          dataAmount: t.Integer(),
          dataUnit: t.String(),
          validityDays: t.Integer(),
          networkType: t.String(),
          price: t.Integer(),
          currency: t.String(),
          providerId: t.String(),
          activationType: t.String(),
          coverageDescription: t.Nullable(t.String()),
          isPopular: t.Boolean(),
          isFeatured: t.Boolean(),
          isActive: t.Boolean(),
          countryId: t.Nullable(t.String()),
          regionId: t.Nullable(t.String()),
        })
      ),
    }
  )
  .delete("/:id", async ({ params: { id } }): Promise<ApiResponse> => {
    try {
      await PlanRepository.delete(id);
      return { success: true, data: { id } };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Failed to delete plan",
        },
      };
    }
  });
