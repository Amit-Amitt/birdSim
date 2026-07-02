import { Elysia, t } from "elysia";
import { MarketplaceRepository } from "../repositories/marketplace.repository";
import type { ApiResponse } from "@birdsim/types";

export const searchRoute = new Elysia().get(
  "/search",
  async ({ query: { q } }): Promise<ApiResponse> => {
    try {
      const results = await MarketplaceRepository.globalSearch(q || "");
      return { success: true, data: results };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Search query failed",
        },
      };
    }
  },
  {
    query: t.Object({
      q: t.Optional(t.String()),
    }),
  },
);
