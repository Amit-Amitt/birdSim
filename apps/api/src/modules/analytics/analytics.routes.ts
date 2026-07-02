import { Elysia, t } from "elysia";
import { analyticsController } from "./analytics.controller";
import { TrackEventSchema } from "./analytics.schema";
import { authPlugin } from "../../plugins/auth.plugin";

export const analyticsRoutes = new Elysia({ prefix: "/analytics" })
  .use(authPlugin)
  .post("/track", (ctx) => analyticsController.trackEvent(ctx as any), {
    body: TrackEventSchema,
  })
  // Secure these dashboard endpoints to ADMIN role using authorize("ADMIN") from authPlugin
  .get("/overview", async (ctx) => {
    await (ctx as any).authorize("ADMIN");
    return analyticsController.getOverview();
  })
  .get("/revenue", async (ctx) => {
    await (ctx as any).authorize("ADMIN");
    return analyticsController.getRevenue(ctx as any);
  }, {
    query: t.Object({
      days: t.Optional(t.String()),
    }),
  })
  .get("/conversions", async (ctx) => {
    await (ctx as any).authorize("ADMIN");
    return analyticsController.getConversions();
  })
  .get("/providers", async (ctx) => {
    await (ctx as any).authorize("ADMIN");
    return analyticsController.getProviders();
  })
  .get("/system-health", async (ctx) => {
    await (ctx as any).authorize("ADMIN");
    return analyticsController.getSystemHealth();
  });
