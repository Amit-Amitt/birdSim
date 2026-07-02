import { Elysia, t } from "elysia";
import { CountryRepository } from "../repositories/country.repository";
import type { ApiResponse } from "@birdsim/types";

export const countriesRoutes = new Elysia({ prefix: "/countries" })
  .get("/", async (): Promise<ApiResponse> => {
    try {
      // Return both active and inactive countries for operations control
      const countries = await CountryRepository.getAll(true);
      return { success: true, data: countries };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Failed to load countries",
        },
      };
    }
  })
  .get("/:slug", async ({ params: { slug } }): Promise<ApiResponse> => {
    try {
      const country = await CountryRepository.getBySlug(slug);
      if (!country) {
        return {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: `Country with slug '${slug}' not found`,
          },
        };
      }
      return { success: true, data: country };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Failed to load country details",
        },
      };
    }
  })
  .post(
    "/",
    async ({ body }): Promise<ApiResponse> => {
      try {
        const country = await CountryRepository.create(body);
        return { success: true, data: country };
      } catch (error) {
        return {
          success: false,
          error: {
            code: "DB_ERROR",
            message: error instanceof Error ? error.message : "Failed to create country",
          },
        };
      }
    },
    {
      body: t.Object({
        name: t.String(),
        isoCode: t.String(),
        slug: t.String(),
        flag: t.Optional(t.String()),
        description: t.Optional(t.String()),
        heroImage: t.Optional(t.String()),
        isActive: t.Optional(t.Boolean()),
      }),
    }
  )
  .patch(
    "/:id",
    async ({ params: { id }, body }): Promise<ApiResponse> => {
      try {
        const country = await CountryRepository.update(id, body);
        return { success: true, data: country };
      } catch (error) {
        return {
          success: false,
          error: {
            code: "DB_ERROR",
            message: error instanceof Error ? error.message : "Failed to update country",
          },
        };
      }
    },
    {
      body: t.Partial(
        t.Object({
          name: t.String(),
          isoCode: t.String(),
          slug: t.String(),
          flag: t.Nullable(t.String()),
          description: t.Nullable(t.String()),
          heroImage: t.Nullable(t.String()),
          isActive: t.Boolean(),
        })
      ),
    }
  )
  .delete("/:id", async ({ params: { id } }): Promise<ApiResponse> => {
    try {
      await CountryRepository.delete(id);
      return { success: true, data: { id } };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Failed to delete country",
        },
      };
    }
  });
