# BirdSIM eSIM Provider Integration & Provisioning Architecture

This document defines the eSIM Provider Integration and Asynchronous Provisioning System Architecture for BirdSIM.

---

## 1. Provider Abstraction Design

To ensure BirdSIM never depends on a single vendor, a Provider Abstraction Layer is implemented. Every eSIM provider adapter must implement a common interface.

```typescript
export interface ESimProfile {
  iccid: string;
  qrCodeUrl: string;
  activationCode: string;
  providerReference: string;
  status: "CREATED" | "ACTIVE" | "EXPIRED" | "SUSPENDED" | "CANCELLED";
}

export interface ESimUsage {
  iccid: string;
  totalDataBytes: number;
  remainingDataBytes: number;
  expiryDate: Date | null;
  status: string;
}

export interface ESimProvider {
  /**
   * Performs connectivity check to the provider's endpoint
   */
  healthCheck(): Promise<{ status: "HEALTHY" | "UNHEALTHY"; latencyMs: number }>;

  /**
   * Fetches the provider's active pricing plans
   */
  getPlans(): Promise<Array<{ providerPlanId: string; name: string; priceCents: number }>>;

  /**
   * Purchases a new eSIM profile from the provider
   */
  purchasePlan(providerPlanId: string, transactionId: string): Promise<ESimProfile>;

  /**
   * Retrieves status updates for an active eSIM
   */
  getESim(iccid: string): Promise<ESimProfile>;

  /**
   * Retrieves usage metrics (remaining bytes and expiry) for an eSIM
   */
  getUsage(iccid: string): Promise<ESimUsage>;

  /**
   * Tops up an existing eSIM with additional data plan
   */
  topupPlan(
    iccid: string,
    providerPlanId: string,
  ): Promise<{ success: boolean; reference: string }>;

  /**
   * Temporarily suspends eSIM connection
   */
  suspendESim(iccid: string): Promise<boolean>;

  /**
   * Permanent cancellation of eSIM profile
   */
  cancelESim(iccid: string): Promise<boolean>;
}
```

### Adding New Providers

New provider adapters (e.g. `FutureProvider`) implement `ESimProvider`. The adapter is registered inside a factory mapper (`ProviderFactory`). The core business logic remains unchanged.

---

## 2. Provisioning Workflow Diagram

The sequence below details the asynchronous provisioning workflow that runs after payment confirmation:

```mermaid
sequenceDiagram
    participant Webhook as Webhook Handler
    participant JobQueue as Provisioning Job Queue
    participant Worker as Provisioning Worker
    participant DB as Postgres Database
    participant Adapter as Provider Adapter
    participant VendorAPI as Vendor eSIM API

    Webhook->>DB: Update Order (PAID)
    Webhook->>JobQueue: enqueueJob({ orderId, planId, userId })
    Webhook-->>Webhook: Return 200 OK to Stripe

    Note over JobQueue, Worker: Asynchronous worker processing
    JobQueue->>Worker: dequeueJob()
    Worker->>DB: Create ProvisioningJob (state: PROCESSING)
    Worker->>DB: Find ProviderPlan Mapping
    DB-->>Worker: Return providerPlanId & providerAdapterKey

    Worker->>Adapter: purchasePlan(providerPlanId)
    Adapter->>VendorAPI: POST /v1/esim/purchase (signed credentials)
    VendorAPI-->>Adapter: Return eSIM (iccid, qrCode, activationCode)

    Worker->>DB: Save ESim record & Update ProvisioningJob (state: COMPLETED)
    Worker->>DB: Update Order (state: COMPLETED)
    Worker->>Worker: Trigger Event: ESimProvisioned
```

---

## 3. Queue Architecture

To prevent API timeouts from blocking checkouts, provisioning runs asynchronously inside a retry-safe background queue.

```mermaid
stateDiagram-v2
    [*] --> PENDING : Enqueue Job
    PENDING --> PROCESSING : Worker takes job
    PROCESSING --> COMPLETED : Success
    PROCESSING --> RETRYING : Error caught (temporary timeout/429)
    RETRYING --> PENDING : Wait with exponential backoff
    RETRYING --> FAILED : Max retries (3) reached
    FAILED --> DLQ : Enqueue to Dead Letter Queue (DLQ)
    DLQ --> [*]
```

### Queue Implementation Policies:

1. **At-Least-Once Delivery**: Jobs stay in the queue until completed or sent to the DLQ.
2. **Exponential Backoff**: Retries wait `initialDelay * 2^attempt` (e.g., 5s, 10s, 20s) to prevent spamming vendor endpoints during outages.
3. **Dead Letter Queue (DLQ)**: Failed jobs trigger notifications to developers for manual troubleshooting.

---

## 4. Database Architecture (Prisma Schemas)

The following tables are added to the Prisma schema to track provider configurations, mappings, and jobs:

```prisma
enum ProvisioningState {
  PENDING
  PROCESSING
  PURCHASED
  ESIM_CREATED
  QR_GENERATED
  COMPLETED
  FAILED
  RETRYING
}

model Provider {
  id           String        @id @default(uuid()) @db.Uuid
  name         String        @unique // e.g. "ESimGo", "Airalo"
  adapterKey   String        @map("adapter_key") // maps to ProviderFactory key
  isEnabled    Boolean       @default(true) @map("is_enabled")
  secretKeyEnc String        @map("secret_key_encrypted") // credentials stored encrypted
  createdAt    DateTime      @default(now()) @map("created_at")
  updatedAt    DateTime      @updatedAt @map("updated_at")

  providerPlans ProviderPlan[]
  transactions  ProviderTransaction[]

  @@map("providers")
}

model ProviderPlan {
  id             String   @id @default(uuid()) @db.Uuid
  providerId     String   @map("provider_id") @db.Uuid
  provider       Provider @relation(fields: [providerId], references: [id], onDelete: Cascade)

  providerPlanId String   @map("provider_plan_id") // Provider's plan key
  birdsimPlanId  String   @map("birdsim_plan_id") @db.Uuid
  birdsimPlan    Plan     @relation(fields: [birdsimPlanId], references: [id], onDelete: Cascade)

  createdAt      DateTime @default(now()) @map("created_at")
  updatedAt      DateTime @updatedAt @map("updated_at")

  @@unique([providerId, birdsimPlanId])
  @@map("provider_plans")
}

model ProvisioningJob {
  id         String            @id @default(uuid()) @db.Uuid
  orderId    String            @unique @map("order_id") @db.Uuid
  order      Order             @relation(fields: [orderId], references: [id])
  status     ProvisioningState @default(PENDING)
  retryCount Int               @default(0) @map("retry_count")
  errorLogs  String?           @map("error_logs")
  createdAt  DateTime          @default(now()) @map("created_at")
  updatedAt  DateTime          @updatedAt @map("updated_at")

  @@index([status])
  @@map("provisioning_jobs")
}

model ProviderTransaction {
  id             String   @id @default(uuid()) @db.Uuid
  providerId     String   @map("provider_id") @db.Uuid
  provider       Provider @relation(fields: [providerId], references: [id])
  orderId        String   @map("order_id") @db.Uuid
  order          Order    @relation(fields: [orderId], references: [id])
  amountCents    Int      @map("amount_cents")
  status         String
  rawResponse    String?  @map("raw_response")
  createdAt      DateTime @default(now()) @map("created_at")

  @@map("provider_transactions")
}

model ESimUsage {
  id                 String    @id @default(uuid()) @db.Uuid
  esimId             String    @unique @map("esim_id") @db.Uuid
  esim               ESim      @relation(fields: [esimId], references: [id], onDelete: Cascade)
  totalBytes         BigInt    @map("total_bytes")
  remainingBytes     BigInt    @map("remaining_bytes")
  lastCheckedAt      DateTime  @default(now()) @map("last_checked_at")
  expiryDate         DateTime? @map("expiry_date")

  @@map("esim_usages")
}
```

---

## 5. Service Layer Design

### 1. ProvisioningService

- `startProvisioning(orderId)`: Logs a new job and pushes it to the queue.
- `executeJob(jobId)`: Main worker handler. Fetches details, contacts `ProviderService` to purchase, saves active eSIM profiles, and updates orders to `COMPLETED`.
- `handleFailure(jobId, error)`: Logs errors, increments retry counters, and handles DLQ escalations.

### 2. ProviderService

- `purchasePlan(birdsimPlanId, transactionId)`: Looks up provider mappings, selects the active vendor adapter, triggers API orders, and logs provider transactions.
- `getUsage(iccid)`: Queries usage details from active provider adapters.

### 3. UsageService

- `syncUsage(iccid)`: Cron job query to fetch remaining data limits and cache them locally in `ESimUsage`.

### 4. TopUpService

- `applyTopUp(esimId, topupId)`: Processes topup payments, contacts the provider adapter, and clears the local usage cache.

---

## 6. Repository Layer Design

### 1. ProvisioningRepository

- `findPending()`: Returns jobs with pending statuses.
- `updateState(jobId, state, errorLogs?)`: Transitions job states and logs errors.

### 2. ESimRepository

- `saveESimProfile(orderId, iccid, qrCode, activationCode)`: Creates a new active eSIM record.

### 3. UsageRepository

- `updateUsage(esimId, totalBytes, remainingBytes, expiry)`: Updates usage metrics.

---

## 7. Failure Recovery & Circuit Breaker Strategy

### Fallback Providers

If a destination supports multiple providers, the mapping database tracks fallback options. If `Provider A` fails twice consecutively, the system routes the request to `Provider B` to ensure the customer receives their eSIM.

### Circuit Breaker Pattern

If a provider's endpoints return repeated `5xx` errors:

1. The circuit transitions to **OPEN**.
2. New checkouts for that provider's plans are blocked or rerouted.
3. The health service periodically checks the endpoint to transition the circuit back to **CLOSED** when reachability is restored.

---

## 8. Health Monitoring Design

The `ProviderHealthService` runs checkups every 5 minutes:

- **Metrics Collected**:
  - API Reachability (ping checks).
  - Success Rates (successful requests vs total).
  - Latency (response delays in milliseconds).
- **Health Score**: Calculated as:
  $$\text{Score} = (\text{Success Rate} \times 0.6) + \left(\frac{1000}{\text{LatencyMs}} \times 0.4\right)$$
- If the score falls below a set threshold, the plan router defaults to fallbacks.

---

## 9. Event Architecture

To decouple the provisioning system from notification services, the worker emits events using a Node.js `EventEmitter` or message bus:

| Event Name              | Schema Payload                                        | Target Consumers             |
| :---------------------- | :---------------------------------------------------- | :--------------------------- |
| `OrderPaid`             | `{ orderId: string, planId: string, userId: string }` | Provisioning Queue           |
| `ProvisioningStarted`   | `{ jobId: string, orderId: string }`                  | Audit Logs                   |
| `ProvisioningCompleted` | `{ orderId: string, esimId: string, iccid: string }`  | Notifications, Email Service |
| `ProvisioningFailed`    | `{ jobId: string, orderId: string, error: string }`   | Slack Alerts, DLQ Monitors   |
| `ESimActivated`         | `{ iccid: string, timestamp: Date }`                  | Usage Sync Service           |

---

## 10. Folder Structure Spec

```
apps/api/src/
├── modules/
│   ├── provisioning/
│   │   ├── provisioning.worker.ts     # Job processor
│   │   ├── provisioning.service.ts    # Queue and job status updates
│   │   └── provisioning.repository.ts # Database transactions for jobs
│   │
│   └── providers/
│       ├── provider.factory.ts        # Dynamically matches adapter keys
│       ├── provider.service.ts        # Routes calls to adapters
│       │
│       └── adapters/                  # Dedicated vendor integrations
│           ├── esim-go.adapter.ts
│           ├── airalo.adapter.ts
│           ├── one-global.adapter.ts
│           └── mock.adapter.ts
```

Providers are isolated under `adapters/` to keep clean boundaries.
