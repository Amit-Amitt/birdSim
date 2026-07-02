export type UserRole = "USER" | "ADMIN";

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export type ESimStatus = "PENDING" | "ACTIVE" | "EXPIRED" | "SUSPENDED";

export interface ESim {
  id: string;
  iccid: string;
  status: ESimStatus;
  userId: string;
  planId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Plan {
  id: string;
  name: string;
  dataLimitGb: number;
  durationDays: number;
  priceCents: number;
  region: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// API Responses
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
