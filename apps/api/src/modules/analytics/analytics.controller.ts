import { analyticsService } from "./analytics.service";
import { EventType } from "./analytics.schema";

export class AnalyticsController {
  async trackEvent(ctx: {
    body: {
      name: EventType;
      userId?: string;
      anonymousId?: string;
      properties: any;
      traceId?: string;
      sessionId?: string;
      ipAddress?: string;
      userAgent?: string;
      countryCode?: string;
    };
    headers: Record<string, string | undefined>;
  }) {
    const { name, userId, anonymousId, properties, traceId, sessionId, ipAddress, userAgent, countryCode } = ctx.body;
    
    // Fallback to request headers context
    const enrichedContext = {
      anonymousId: anonymousId || ctx.headers["x-session-id"],
      traceId: traceId || ctx.headers["x-trace-id"] || ctx.headers["x-request-id"],
      sessionId: sessionId || ctx.headers["x-session-id"],
      ipAddress: ipAddress || ctx.headers["x-real-ip"] || ctx.headers["x-forwarded-for"],
      userAgent: userAgent || ctx.headers["user-agent"],
      countryCode: countryCode || ctx.headers["cf-ipcountry"],
    };

    await analyticsService.trackEvent(name, userId, properties, enrichedContext);

    return {
      success: true,
      message: "Event tracked successfully",
    };
  }

  async getOverview() {
    const data = await analyticsService.getOverview();
    return {
      success: true,
      data,
    };
  }

  async getRevenue(ctx: { query: { days?: string } }) {
    const days = ctx.query.days ? parseInt(ctx.query.days) : 30;
    const data = await analyticsService.getRevenue(days);
    return {
      success: true,
      data,
    };
  }

  async getConversions() {
    const data = await analyticsService.getConversions();
    return {
      success: true,
      data,
    };
  }

  async getProviders() {
    const data = await analyticsService.getProviders();
    return {
      success: true,
      data,
    };
  }

  async getSystemHealth() {
    const data = await analyticsService.getSystemHealth();
    return {
      success: true,
      data,
    };
  }
}
export const analyticsController = new AnalyticsController();
