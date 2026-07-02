import { Elysia, t } from "elysia";
import { RegionRepository } from "../repositories/region.repository";
import type { ApiResponse } from "@birdsim/types";

export const regionsRoutes = new Elysia({ prefix: "/regions" })
  .get("/", async (): Promise<ApiResponse> => {
    try {
      const regions = await RegionRepository.getAll(true);
      return { success: true, data: regions };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Failed to load regions",
        },
      };
    }
  })
  .get("/:slug", async ({ params: { slug } }): Promise<ApiResponse> => {
    try {
      const region = await RegionRepository.getBySlug(slug);
      if (!region) {
        return {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: `Region with slug '${slug}' not found`,
          },
        };
      }
      return { success: true, data: region };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Failed to load region details",
        },
      };
    }
  })
  .post(
    "/",
    async ({ body }): Promise<ApiResponse> => {
      try {
        const region = await RegionRepository.create(body);
        return { success: true, data: region };
      } catch (error) {
        return {
          success: false,
          error: {
            code: "DB_ERROR",
            message: error instanceof Error ? error.message : "Failed to create region",
          },
        };
      }
    },
    {
      body: t.Object({
        name: t.String(),
        slug: t.String(),
        description: t.Optional(t.String()),
        isActive: t.Optional(t.Boolean()),
      }),
    }
  )
  .patch(
    "/:id",
    async ({ params: { id }, body }): Promise<ApiResponse> => {
      try {
        const region = await RegionRepository.update(id, body);
        return { success: true, data: region };
      } catch (error) {
        return {
          success: false,
          error: {
            code: "DB_ERROR",
            message: error instanceof Error ? error.message : "Failed to update region",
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
          isActive: t.Boolean(),
        })
      ),
    }
  )
  .delete("/:id", async ({ params: { id } }): Promise<ApiResponse> => {
    try {
      await RegionRepository.delete(id);
      return { success: true, data: { id } };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Failed to delete region",
        },
      };
    }
  });
