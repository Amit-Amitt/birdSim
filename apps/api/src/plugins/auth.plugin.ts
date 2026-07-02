import { Elysia } from "elysia";
import { jwt } from "@elysiajs/jwt";
import { prisma } from "@birdsim/db";

export interface UserContextPayload {
  id: string;
  email: string;
  role: "USER" | "ADMIN";
  emailVerified: Date | null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const authPlugin: Elysia<any, any, any, any, any, any> = new Elysia({ name: "authPlugin" })
  .use(
    jwt({
      name: "jwt",
      secret: process.env.JWT_SECRET || "birdsim-jwt-super-secret-key-change-in-prod",
    }),
  )
  .derive({ as: "global" }, ({ jwt, headers: { authorization } }) => {
    return {
      /**
       * Fetches user context from database using Authorization Header Bearer JWT
       */
      getCurrentUser: async (): Promise<UserContextPayload | null> => {
        if (!authorization) return null;

        const [type, token] = authorization.split(" ");
        if (type !== "Bearer" || !token) return null;

        const payload = await jwt.verify(token);
        if (!payload || !payload.sub) return null;

        const user = await prisma.user.findUnique({
          where: { id: payload.sub as string },
          select: { id: true, email: true, role: true, emailVerified: true },
        });

        if (!user) return null;

        return {
          id: user.id,
          email: user.email,
          role: user.role as "USER" | "ADMIN",
          emailVerified: user.emailVerified,
        };
      },
    };
  })
  .derive({ as: "global" }, ({ getCurrentUser }) => {
    return {
      /**
       * Verifies user token is present and verified. Throws errors mapped to HTTP responses if not.
       */
      authenticate: async (): Promise<UserContextPayload> => {
        const user = await getCurrentUser();
        if (!user) {
          throw new Error("UNAUTHORIZED");
        }
        if (!user.emailVerified) {
          throw new Error("EMAIL_NOT_VERIFIED");
        }
        return user;
      },

      /**
       * Verifies user token exists and checks role match. Throws standard errors if unauthorized.
       */
      authorize: async (requiredRole: "USER" | "ADMIN"): Promise<UserContextPayload> => {
        const user = await getCurrentUser();
        if (!user) {
          throw new Error("UNAUTHORIZED");
        }
        if (user.role !== requiredRole && user.role !== "ADMIN") {
          throw new Error("FORBIDDEN");
        }
        return user;
      },
    };
  })
  .onError({ as: "global" }, ({ error, set }) => {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") {
        set.status = 401;
        return {
          success: false,
          message: "Unauthorized: Invalid or missing token",
          errors: [],
        };
      }
      if (error.message === "EMAIL_NOT_VERIFIED") {
        set.status = 403;
        return {
          success: false,
          message: "Forbidden: Email verification is required",
          errors: [],
        };
      }
      if (error.message === "FORBIDDEN") {
        set.status = 403;
        return {
          success: false,
          message: "Forbidden: Insufficient privileges",
          errors: [],
        };
      }
    }
  });
