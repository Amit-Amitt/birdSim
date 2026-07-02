# BirdSIM Admin Panel, Operations Dashboard & Provider Management Architecture

This document defines the Admin Panel, Operations Dashboard, and Provider Management Architecture for BirdSIM.

---

## 1. Admin Architecture

The Admin Panel is designed as a secure, high-density dashboard tailored for administrators, support agents, finance teams, and operations managers.

### Visual Styling Specs:

- **Background**: Matte Dark Mode (`#0D0E12` onyx-dark/zinc).
- **Widgets**: Monochromatic, clean cards with structured borders (`border-neutral-800`), emphasizing high information density.
- **Accents**: Secondary green `#22C55E` for success rates, and amber `#F59E0B` for warnings or degraded statuses.

---

## 2. Role-Based Access Control (RBAC) Design

BirdSIM defines five administrative roles mapped to permission scopes:

| Role            | Access Control Scope | Key Operations                                                  |
| :-------------- | :------------------- | :-------------------------------------------------------------- |
| **SUPER_ADMIN** | Full Access          | Manage admin roles, edit security keys, delete records.         |
| **ADMIN**       | Business Operations  | Plan creations, coupon settings, manual provisioning overrides. |
| **SUPPORT**     | Customer Support     | View customers, search orders, trigger template emails.         |
| **OPERATIONS**  | Tech Operations      | Monitor providers, trigger queue retries, view error logs.      |
| **FINANCE**     | Finance & Billing    | View revenue statistics, issue Stripe refunds.                  |

### RBAC Middleware Guard:

ElysiaJS route-level checks verify permissions by evaluating the user's role metadata:

```typescript
export const rbacGuard = (allowedRoles: string[]) => {
  return async ({ getCurrentUser }) => {
    const user = await getCurrentUser();
    if (!user || !allowedRoles.includes(user.role)) {
      throw new Error("FORBIDDEN");
    }
  };
};
```

---

## 3. Operations Dashboard Design

The home screen provides operators with a real-time health overview of the system:

- **Revenue Tracker**: Displays today's and this month's revenue with trend indicators.
- **Active Connections**: Total count of active eSIM profiles.
- **Queue Health Metric**: Success/failure rates of provisioning jobs.
- **Adapter Status Cards**: Individual cards for each provider showing health scores and response times.

---

## 4. Provider Management Design

Provides tools to audit third-party providers (e.g. ESimGo, OneGlobal, Airalo):

```
+-------------------------------------------------------------+
|                     ESimGo Provider                         |
|  Status: [ ACTIVE ]                 Health Score: [ 98.4% ] |
|  Success Rate: 99.2%                Latency: 310ms          |
|  Error Rate: 0.8%                   Connection: [ TEST ]    |
|  [ ENABLE ]  [ DISABLE ]            [ VIEW ENDPOINT LOGS ]  |
+-------------------------------------------------------------+
```

---

## 5. Provisioning Workflow Architecture

Allows operators to intervene in stuck or failed provisioning queues:

```mermaid
stateDiagram-v2
    [*] --> JobFailed : Job state is FAILED
    JobFailed --> ViewLogs : Operator inspects logs
    ViewLogs --> RetryJob : Trigger POST /admin/provisioning/:id/retry
    RetryJob --> PROCESSING : Re-enqueue job
    ViewLogs --> ForceComplete : Manual update (POST /admin/provisioning/:id/force)
    ForceComplete --> COMPLETED : Manually set order as COMPLETED
    ViewLogs --> Escalate : Escalate to Super Admin
    Escalate --> [*]
    COMPLETED --> [*]
```

---

## 6. Revenue Dashboard Design

Provides the finance team with billing statistics:

- **Metrics**: Total sales, profit estimates, refund rates, coupon conversion rates.
- **Regional Sales**: Interactive map showing top purchasing countries.
- **Top eSIM Plans**: Lists the most popular eSIM destinations and data packages.

---

## 7. Admin API Design

All endpoints require administrative headers and are grouped under `/admin`:

### 1. Operations

- **GET `/admin/dashboard`**: Aggregates general system metrics.
- **GET `/admin/provisioning`**: Lists failed and active provisioning jobs.
- **POST `/admin/provisioning/:id/retry`**: Re-enqueues failed jobs.
- **POST `/admin/provisioning/:id/force-complete`**: Manually sets a job status to `COMPLETED`.

### 2. Customers & Orders

- **GET `/admin/customers`**: Paginated list of users.
- **PATCH `/admin/users/:id/suspend`**: Suspends user logins.
- **GET `/admin/orders`**: Lists all system orders.

### 3. Finance

- **POST `/admin/refunds`**: Initiates a Stripe refund.
  - _Request Body_: `{ orderId: string, reason: string }`
- **GET `/admin/transactions`**: Lists transaction history.

### 4. Provider Settings

- **PATCH `/admin/providers/:id/toggle`**: Enables or disables a provider.
- **POST `/admin/providers/:id/test`**: Performs reachability tests.

---

## 8. React Query Strategy

- **`useAdminDashboard()`**: Queries GET `/admin/dashboard`.
- **`useCustomers(page, filter)`**: Queries GET `/admin/customers`.
- **`useProviders()`**: Queries GET `/admin/providers`.
- **`useProvisioningJobs()`**: Queries GET `/admin/provisioning`.
- **`useRefunds()`**: Queries GET `/admin/refunds`.

### Cache Invalidation Policies

- Mutations like `retryJob` or `toggleProvider` immediately invalidate their corresponding queries (e.g. `["provisioning"]`, `["providers"]`) to update the UI without delay.

---

## 9. Security & Audit Architecture

### Immutable Audit Logs

All administrative actions write to a write-once database table (`audit_logs`) that cannot be modified:

```prisma
model AuditLog {
  id         String   @id @default(uuid()) @db.Uuid
  operatorId String   @map("operator_id") @db.Uuid
  operator   User     @relation(fields: [operatorId], references: [id])
  action     String   // e.g. "USER_SUSPEND", "REFUND_ISSUED"
  details    String   // JSON payload tracking changes
  ipAddress  String   @map("ip_address")
  createdAt  DateTime @default(now()) @map("created_at")

  @@map("audit_logs")
}
```

### Sensitive Actions

Destructive actions (like issuing refunds or disabling providers) require re-entering password credentials or a secondary confirmation dialog before execution.

---

## 10. Folder Structure Spec

```
apps/web/src/
├── app/
│   └── admin/
│       ├── layout.tsx             # Sidebar with RBAC permission gate checks
│       ├── page.tsx               # Main Operations Dashboard
│       │
│       ├── customers/
│       │   ├── page.tsx           # Customer list
│       │   └── [id]/
│       │       └── page.tsx       # Customer timeline & actions
│       │
│       ├── providers/
│       │   └── page.tsx           # Health monitoring & toggle options
│       │
│       └── provisioning/
│           └── page.tsx           # Job logs and retry panels
│
├── components/
│   └── admin/
│       ├── data-table.tsx         # Reusable data table component
│       ├── health-badge.tsx       # Color-coded status badge
│       └── audit-log-viewer.tsx   # Audit logs timeline component
```

Non-admin client dashboard pages are kept separate from the admin panel to ensure modularity.
