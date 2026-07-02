import { analyticsRepository } from "../modules/analytics/analytics.repository";

export interface AuditRecordInput {
  action: "LOGIN" | "LOGOUT" | "ADMIN_ACTION" | "REFUND" | "PROVISIONING_ACTION" | string;
  actorId?: string;
  targetId?: string;
  targetType?: string;
  ipAddress?: string;
  userAgent?: string;
  payload?: Record<string, any>;
}

export class AuditService {
  async record(input: AuditRecordInput) {
    try {
      return await analyticsRepository.saveAuditLog({
        actorId: input.actorId,
        action: input.action,
        targetId: input.targetId,
        targetType: input.targetType,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
        payload: input.payload || {},
      });
    } catch (error) {
      // In a real SRE flow, we write a stdout warning if database writing fails to prevent blocking user processes
      console.error("[AuditService] Failed to record audit log:", error);
    }
  }

  async getLogs(filters: {
    actorId?: string;
    action?: string;
    targetType?: string;
    limit?: number;
  } = {}) {
    // Queries the database audit log records
    const limit = filters.limit || 50;
    const queryFilters: any = {};
    
    if (filters.actorId) queryFilters.actorId = filters.actorId;
    if (filters.action) queryFilters.action = filters.action;
    if (filters.targetType) queryFilters.targetType = filters.targetType;

    const { prisma } = await import("@birdsim/db");
    return prisma.auditLog.findMany({
      where: queryFilters,
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }
}

export const auditService = new AuditService();
