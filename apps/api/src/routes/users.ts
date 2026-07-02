import { Elysia, t } from "elysia";
import { prisma } from "@birdsim/db";
import { authPlugin } from "../plugins/auth.plugin";
import type { ApiResponse } from "@birdsim/types";

export const usersRoutes = new Elysia({ prefix: "/users" })
  .use(authPlugin)
  .get("/", async ({ authorize }): Promise<ApiResponse> => {
    try {
      await authorize("ADMIN");
      const users = await prisma.user.findMany();
      return { success: true, data: users };
    } catch (error) {
      return {
        success: false,
        error: {
          code: "DB_ERROR",
          message: error instanceof Error ? error.message : "Failed to load users",
        },
      };
    }
  })
  .post(
    "/",
    async ({ body }): Promise<ApiResponse> => {
      try {
        const user = await prisma.user.create({
          data: {
            email: body.email,
            name: body.name || null,
            role: body.role === "ADMIN" ? "ADMIN" : "USER",
          },
        });
        return { success: true, data: user };
      } catch (error) {
        return {
          success: false,
          error: {
            code: "DB_ERROR",
            message: error instanceof Error ? error.message : "Failed to create user",
          },
        };
      }
    },
    {
      body: t.Object({
        email: t.String({ format: "email" }),
        name: t.Optional(t.String()),
        role: t.Optional(t.Union([t.Literal("USER"), t.Literal("ADMIN")])),
      }),
    },
  );
