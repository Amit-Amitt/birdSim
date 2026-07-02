import { prisma } from "@birdsim/db";
import { EventType } from "./analytics.schema";

export class AnalyticsRepository {
  async saveEvent(data: {
    name: EventType;
    userId?: string;
    anonymousId?: string;
    properties: any;
    traceId?: string;
    sessionId?: string;
    ipAddress?: string;
    userAgent?: string;
    countryCode?: string;
  }) {
    return prisma.analyticsEvent.create({
      data: {
        name: data.name,
        userId: data.userId ? data.userId : null,
        anonymousId: data.anonymousId || null,
        properties: data.properties || {},
        traceId: data.traceId || null,
        sessionId: data.sessionId || null,
        ipAddress: data.ipAddress || null,
        userAgent: data.userAgent || null,
        countryCode: data.countryCode || null,
      },
    });
  }

  async saveAuditLog(data: {
    actorId?: string;
    action: string;
    targetId?: string;
    targetType?: string;
    ipAddress?: string;
    userAgent?: string;
    payload: any;
  }) {
    return prisma.auditLog.create({
      data: {
        actorId: data.actorId || null,
        action: data.action,
        targetId: data.targetId || null,
        targetType: data.targetType || null,
        ipAddress: data.ipAddress || null,
        userAgent: data.userAgent || null,
        payload: data.payload || {},
      },
    });
  }

  async saveMetric(name: string, value: number, labels: any) {
    return prisma.systemMetric.create({
      data: {
        name,
        value,
        labels: labels || {},
      },
    });
  }

  async saveAlert(data: {
    title: string;
    description: string;
    severity: "CRITICAL" | "MEDIUM" | "LOW";
    source: string;
    status: "TRIGGERED" | "ACKNOWLEDGED" | "RESOLVED";
  }) {
    return prisma.alert.create({
      data: {
        title: data.title,
        description: data.description,
        severity: data.severity,
        source: data.source,
        status: data.status,
      },
    });
  }

  async updateAlertStatus(id: string, status: "TRIGGERED" | "ACKNOWLEDGED" | "RESOLVED", resolved: boolean = false) {
    return prisma.alert.update({
      where: { id },
      data: {
        status,
        resolvedAt: resolved ? new Date() : null,
      },
    });
  }

  async saveNotificationLog(data: {
    userId?: string;
    type: "EMAIL" | "SMS" | "PUSH";
    recipient: string;
    title?: string;
    status: "SENT" | "DELIVERED" | "FAILED";
    provider: string;
    errorMessage?: string;
    traceId?: string;
  }) {
    return prisma.notificationLog.create({
      data: {
        userId: data.userId || null,
        type: data.type,
        recipient: data.recipient,
        title: data.title || null,
        status: data.status,
        provider: data.provider,
        errorMessage: data.errorMessage || null,
        traceId: data.traceId || null,
      },
    });
  }

  // Dashboard Aggregation Queries
  async getOverviewMetrics() {
    const now = new Date();
    const past24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [totalUsers, totalOrders, totalEsims, revenueResult] = await Promise.all([
      prisma.user.count(),
      prisma.order.count({ where: { status: "COMPLETED" } }),
      prisma.eSim.count(),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { status: "COMPLETED" },
      }),
    ]);

    const activeUsers24h = await prisma.analyticsEvent.groupBy({
      by: ["userId"],
      where: {
        createdAt: { gte: past24h },
        userId: { not: null },
      },
    });

    const conversionEvents = await prisma.analyticsEvent.groupBy({
      by: ["name"],
      _count: { _all: true },
    });

    return {
      totalUsers,
      activeUsers24h: activeUsers24h.length,
      totalOrders,
      totalEsims,
      totalRevenueCents: revenueResult._sum.totalAmount || 0,
      conversionEvents: conversionEvents.map((c) => ({
        name: c.name,
        count: c._count._all,
      })),
    };
  }

  async getRevenueMetrics(days: number = 30) {
    const pastDays = new Date();
    pastDays.setDate(pastDays.getDate() - days);

    const orders = await prisma.order.findMany({
      where: {
        status: "COMPLETED",
        createdAt: { gte: pastDays },
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    });

    // Group by date
    const dailyRevenue: Record<string, number> = {};
    orders.forEach((o) => {
      const dateStr = o.createdAt.toISOString().split("T")[0];
      dailyRevenue[dateStr] = (dailyRevenue[dateStr] || 0) + o.totalAmount;
    });

    return Object.entries(dailyRevenue).map(([date, amountCents]) => ({
      date,
      amountCents,
    }));
  }

  async getFunnelConversions() {
    const funnelSteps: EventType[] = [
      "plan_viewed",
      "checkout_started",
      "payment_completed",
      "esim_provisioned",
      "esim_activated",
    ];

    const counts = await Promise.all(
      funnelSteps.map(async (step) => {
        const count = await prisma.analyticsEvent.count({
          where: { name: step },
        });
        return { step, count };
      })
    );

    return counts;
  }

  async getProviderPerformance() {
    const metrics = await prisma.systemMetric.findMany({
      where: {
        name: "provider_response_time",
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, // Last 7 days
      },
      orderBy: { createdAt: "desc" },
    });

    const providers: Record<string, { totalLatency: number; count: number; successCount: number }> = {};

    metrics.forEach((m) => {
      const labels = m.labels as any;
      const provider = labels.provider || "unknown";
      const status = labels.status || "success";

      if (!providers[provider]) {
        providers[provider] = { totalLatency: 0, count: 0, successCount: 0 };
      }

      providers[provider].totalLatency += m.value;
      providers[provider].count += 1;
      if (status === "success") {
        providers[provider].successCount += 1;
      }
    });

    return Object.entries(providers).map(([name, data]) => ({
      provider: name,
      avgLatencyMs: Math.round(data.totalLatency / data.count),
      successRate: parseFloat(((data.successCount / data.count) * 100).toFixed(2)),
      totalRequests: data.count,
    }));
  }

  async getSystemMetricsSnapshot() {
    const latestMetrics = await prisma.systemMetric.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    // Group by name
    const grouped: Record<string, number[]> = {};
    latestMetrics.forEach((m) => {
      if (!grouped[m.name]) {
        grouped[m.name] = [];
      }
      grouped[m.name].push(m.value);
    });

    const averages: Record<string, number> = {};
    Object.entries(grouped).forEach(([name, values]) => {
      const sum = values.reduce((a, b) => a + b, 0);
      averages[name] = parseFloat((sum / values.length).toFixed(2));
    });

    return averages;
  }
}
export const analyticsRepository = new AnalyticsRepository();
