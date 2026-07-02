import { auditService } from "./audit.service";

export type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR" | "FATAL";

export interface LogPayload {
  timestamp: string;
  service: string;
  module: string;
  level: LogLevel;
  message: string;
  userId?: string;
  requestId?: string;
  traceId?: string;
  metadata?: Record<string, any>;
  error?: {
    message: string;
    stack?: string;
    code?: string;
  };
}

export interface LogOptions {
  userId?: string;
  requestId?: string;
  traceId?: string;
  metadata?: Record<string, any>;
  error?: Error | { message: string; stack?: string; code?: string };
}

export class LoggingService {
  private serviceName: string;

  constructor(serviceName: string = "api") {
    this.serviceName = serviceName;
  }

  private writeLog(level: LogLevel, message: string, module: string, options: LogOptions = {}) {
    const payload: LogPayload = {
      timestamp: new Date().toISOString(),
      service: this.serviceName,
      module,
      level,
      message,
      userId: options.userId,
      requestId: options.requestId,
      traceId: options.traceId,
      metadata: options.metadata,
    };

    if (options.error) {
      if (options.error instanceof Error) {
        payload.error = {
          message: options.error.message,
          stack: options.error.stack,
        };
      } else {
        payload.error = options.error;
      }
    }

    // In a production environment, this outputs JSON to stdout
    console.log(JSON.stringify(payload));
  }

  info(message: string, module: string, options?: LogOptions) {
    this.writeLog("INFO", message, module, options);
  }

  warn(message: string, module: string, options?: LogOptions) {
    this.writeLog("WARN", message, module, options);
  }

  error(message: string, module: string, options?: LogOptions) {
    this.writeLog("ERROR", message, module, options);
  }

  fatal(message: string, module: string, options?: LogOptions) {
    this.writeLog("FATAL", message, module, options);
  }

  debug(message: string, module: string, options?: LogOptions) {
    this.writeLog("DEBUG", message, module, options);
  }

  async audit(
    action: "LOGIN" | "LOGOUT" | "ADMIN_ACTION" | "REFUND" | "PROVISIONING_ACTION",
    actorId: string,
    message: string,
    module: string,
    options: {
      targetId?: string;
      targetType?: string;
      ipAddress?: string;
      userAgent?: string;
      payload?: Record<string, any>;
      requestId?: string;
      traceId?: string;
    } = {}
  ) {
    this.info(`[AUDIT] [${action}] ${message}`, module, {
      userId: actorId,
      requestId: options.requestId,
      traceId: options.traceId,
      metadata: {
        auditAction: action,
        targetId: options.targetId,
        targetType: options.targetType,
        ...options.payload,
      },
    });

    // Write to audit database table asynchronously
    await auditService.record({
      action,
      actorId,
      targetId: options.targetId,
      targetType: options.targetType,
      ipAddress: options.ipAddress,
      userAgent: options.userAgent,
      payload: options.payload || {},
    });
  }
}

export const logger = new LoggingService("api");
export const loggingService = logger;
