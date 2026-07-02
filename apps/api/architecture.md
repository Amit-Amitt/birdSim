# BirdSIM API Backend Architecture Design

This document details the architectural design, folder structure, domain boundaries, data flows, and security guidelines for the BirdSIM ElysiaJS backend API (`apps/api`).

---

## 1. Directory Structure

The BirdSIM API is structured using a Layered Clean Architecture combined with Feature-Based Modularity inside the `modules` directory. This promotes loose coupling, high cohesiveness, and clear separation of concerns (SoC).

```
apps/api/src/
├── app.ts                  # Elysia application instance setup & middleware wiring
├── server.ts               # HTTP Server entry point (starts Elysia via Bun.serve)
│
├── modules/                # Feature modules grouped by business domains
│   ├── auth/               # User registration, login, token refresh, reset flows
│   ├── user/               # User profile management and preferences
│   ├── country/            # Country lookup and data querying
│   ├── region/             # Region configurations
│   ├── plan/               # eSIM pricing plan catalog
│   ├── order/              # Purchases and shopping flows
│   ├── esim/               # eSIM provisioning, activation, and usage
│   ├── topup/              # eSIM data topup capabilities
│   ├── payment/            # Stripe integration and checkout pipelines
│   ├── coupon/             # Coupon code evaluations
│   ├── referral/           # Referral rewards and code tracking
│   ├── affiliate/          # Affiliate program commission management
│   └── admin/              # Dashboard statistics and administrative endpoints
│
├── services/               # Global services shared across multiple modules
├── repositories/           # Base repository interfaces and global query systems
├── middleware/             # HTTP request hooks (auth checks, rate limiting, error catching)
├── plugins/                # Reusable Elysia plugin wrappers (Prisma, JWT, Stripe, Resend)
├── providers/              # Abstraction layer for third-party eSIM carrier APIs
├── validators/             # Shared validation schemas (Zod or TypeBox)
├── types/                  # Shared TypeScript type definitions internal to the API
├── utils/                  # Reusable utility functions (formatting, dates, hashing)
├── config/                 # Environment variable schemas and global static settings
└── lib/                    # SDK clients/singletons (Stripe SDK, Resend SDK, etc.)
```

---

## 2. Directory Responsibilities

### Core Directory Mappings

| Directory       | Primary Responsibility                                                                                        | Architectural Rule                                                                                                  |
| :-------------- | :------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------ |
| `modules/`      | Houses isolated business domains containing controllers, services, repositories, schemas, and routes.         | Domain logic must remain isolated. Modules can import services from other modules, but never repositories directly. |
| `services/`     | Contains global orchestrations that do not belong to a single module (e.g., mailer service, system health).   | Must not directly interact with HTTP requests or responses.                                                         |
| `repositories/` | Global base database queries.                                                                                 | Database access only.                                                                                               |
| `middleware/`   | Intercepts HTTP requests to execute side-effects (e.g., authentication checks, rate limiting, audit logging). | Must return responses or set headers before passing control to routers.                                             |
| `plugins/`      | Configures and registers shared, reusable Elysia plugins into the context.                                    | Injects dependencies (like the Prisma client or JWT manager) into Elysia handlers.                                  |
| `providers/`    | Standardizes interfaces for communicating with external APIs (e.g., eSIM distributors).                       | Business logic must communicate only through the abstract provider interfaces.                                      |
| `validators/`   | Stores shared TypeBox request parameter/body validation definitions.                                          | Used in Elysia controllers for input sanitation.                                                                    |
| `config/`       | Validates environment variables (`DATABASE_URL`, `JWT_SECRET`, etc.) at startup using Zod.                    | Prevents application boot if variables are misconfigured.                                                           |
| `lib/`          | Instantiates and exports singletons for external packages (e.g., Stripe, Resend).                             | Wraps third-party SDK configurations.                                                                               |

### Module Component Responsibilities

Inside each folder in `modules/*` (e.g., `modules/auth/`), files are organized as follows:

1. **`*.controller.ts` (Router/Controller Layer)**:
   - Registers routes and defines request methods, paths, and middlewares.
   - Unpacks incoming payloads, URL parameters, and query options.
   - Validates input formats using the TypeBox schemas.
   - Delegates business execution to the service layer and wraps outputs in the standard API envelope.
2. **`*.service.ts` (Service Layer)**:
   - Holds core business logic, rule evaluations, and transaction limits.
   - Handles multi-step orchestration (e.g., billing an order -> provisioning an eSIM -> sending a receipt email).
   - Interacts with providers and external integrations.
   - Manages Prisma transactional boundaries (`prisma.$transaction`).
3. **`*.repository.ts` (Repository Layer)**:
   - Wraps database-specific CRUD queries.
   - No business logic or input validation.
   - Receives raw arguments from the service layer, executes queries against the Prisma Client, and returns Prisma records.
4. **`*.schema.ts` (Validation Layer)**:
   - Houses TypeBox request/response schemas.
   - Injected into controllers to validate query parameters, URL path variables, and body values.

---

## 3. Module Architecture Details

### Auth Module

- **Responsibilities**: Registration, login (password-based), JWT Access/Refresh Token issuance and rotation, logging out (invalidating refresh tokens), password reset email cycles, and verification email verification.
- **Files**: `auth.controller.ts`, `auth.service.ts`, `auth.repository.ts`, `auth.schema.ts`.

### User Module

- **Responsibilities**: Fetching user profiles, updating display details, managing communication preferences, and handling profile picture uploads (avatars) via S3/CDN.
- **Files**: `user.controller.ts`, `user.service.ts`, `user.repository.ts`, `user.schema.ts`.

### Country Module

- **Responsibilities**: Exposing the list of supported countries, filtering by activity status or region, retrieving country-specific meta details, flags, and slugs.
- **Files**: `country.controller.ts`, `country.service.ts`, `country.repository.ts`, `country.schema.ts`.

### Region Module

- **Responsibilities**: Providing lists of geographic regions (e.g., Europe, Latin America) and mapping regions to their corresponding packages and plans.
- **Files**: `region.controller.ts`, `region.service.ts`, `region.repository.ts`, `region.schema.ts`.

### Plan Module

- **Responsibilities**: Searching the pricing catalog. Allows clients to search, filter by price, validity, data size, country slug, or region slug.
- **Files**: `plan.controller.ts`, `plan.service.ts`, `plan.repository.ts`, `plan.schema.ts`.

### Order Module

- **Responsibilities**: Placing purchase requests. Evaluates plan availability, applies discounts, calculates totals, creates `PENDING` database order records, and provisions eSIM assets upon successful payment validation.
- **Files**: `order.controller.ts`, `order.service.ts`, `order.repository.ts`, `order.schema.ts`.

### eSIM Module

- **Responsibilities**: Dashboard retrieval of active profiles. Loads ICCID values, installation QR code URLs, current cellular carrier connections, and queries provider endpoints to compute cellular data utilization and expiry dates.
- **Files**: `esim.controller.ts`, `esim.service.ts`, `esim.repository.ts`, `esim.schema.ts`.

### TopUp Module

- **Responsibilities**: Processing data replenishment orders. Authenticates that the target eSIM is not expired, queries eligible top-up plans, and issues data additions through the active provider API.
- **Files**: `topup.controller.ts`, `topup.service.ts`, `topup.repository.ts`, `topup.schema.ts`.

### Payment Module

- **Responsibilities**: Stripe Checkout integration. Generates payment intents, hosts webhook listeners to capture checkout completion notifications (`payment_intent.succeeded`), and triggers order completion/refund handlers.
- **Files**: `payment.controller.ts`, `payment.service.ts`, `payment.schema.ts`.

### Coupon Module

- **Responsibilities**: Coupon catalog checking. Validates codes against expirations, minimum order constraints, maximum global limits, and customer usage histories.
- **Files**: `coupon.controller.ts`, `coupon.service.ts`, `coupon.repository.ts`, `coupon.schema.ts`.

### Referral Module

- **Responsibilities**: Tracking signup source keys. Detects registration referral codes, links referring users to referee accounts, and tracks eligible account credits or rewards.
- **Files**: `referral.controller.ts`, `referral.service.ts`, `referral.repository.ts`, `referral.schema.ts`.

### Affiliate Module

- **Responsibilities**: Affiliate portal metrics. Calculates earnings and payout ledger requests, calculates commission metrics, and schedules payouts for affiliate partners.
- **Files**: `affiliate.controller.ts`, `affiliate.service.ts`, `affiliate.repository.ts`, `affiliate.schema.ts`.

### Admin Module

- **Responsibilities**: Administrative panel operations under the `/admin` prefix. Provides dashboard charts, controls user roles, cancels eSIM lines, updates plan pricing, and generates custom coupon codes.
- **Files**: `admin.controller.ts`, `admin.service.ts`, `admin.schema.ts`.

---

## 4. Provider Architecture (eSIM Carrier Abstraction)

To prevent locking the business logic to a single cellular partner, BirdSIM uses a provider abstraction layer. Business modules never interact with raw external API endpoints. Instead, services communicate through a strictly typed interface, with dependencies injected at runtime.

### The ESimProvider Interface

Defined in `src/providers/esim-provider.interface.ts`:

```typescript
export interface ESimPlan {
  providerPlanId: string;
  name: string;
  dataAmountMb: number;
  validityDays: number;
  priceCents: number;
  countries: string[]; // ISO Codes
}

export interface ESimProfile {
  iccid: string;
  qrCodeUrl: string;
  activationCode: string;
  providerReference: string;
  activationStatus: "PENDING" | "ACTIVE" | "EXPIRED";
  expiryDate?: Date;
}

export interface UsageDetails {
  totalBytes: number;
  remainingBytes: number;
  expired: boolean;
}

export interface ESimProvider {
  /**
   * Fetches all plans available from the vendor.
   */
  getPlans(): Promise<ESimPlan[]>;

  /**
   * Purchases and provisions a new eSIM profile.
   */
  purchasePlan(providerPlanId: string, transactionId: string): Promise<ESimProfile>;

  /**
   * Retrieves the current carrier-side status of an eSIM.
   */
  getEsim(iccid: string): Promise<ESimProfile>;

  /**
   * Fetches the image or vector code for eSIM installation.
   */
  getQRCode(iccid: string): Promise<string>;

  /**
   * Replenishes an existing ICCID profile.
   */
  topupPlan(iccid: string, providerPlanId: string, transactionId: string): Promise<boolean>;

  /**
   * Queries real-time cellular data usage for an ICCID.
   */
  getDataUsage(iccid: string): Promise<UsageDetails>;
}
```

### Provider Implementations

All vendors implement the `ESimProvider` interface:

1. **`MockProvider`**: Simulates cellular operations in local development and sandbox deployments without incurring real-world provider costs.
2. **`ESimGoProvider`**: Implements communication and payloads for the eSIM Go API.
3. **`OneGlobalProvider`**: Connects to the OneGlobal eSIM distribution network.

### Dependency Injection

Providers are registered as scoped services in Elysia. A provider factory selects the implementation dynamically based on the configuration properties stored in the database or system environment:

```typescript
// Conceptual wiring inside e.g., plan/esim module:
export const esimProviderPlugin = (app: Elysia) =>
  app.derive(() => {
    const activeProviderName = process.env.ESIM_PROVIDER || "MOCK";
    let provider: ESimProvider;

    switch (activeProviderName) {
      case "ESIM_GO":
        provider = new ESimGoProvider();
        break;
      case "ONE_GLOBAL":
        provider = new OneGlobalProvider();
        break;
      default:
        provider = new MockProvider();
    }

    return { esimProvider: provider };
  });
```

---

## 5. Dependency Flow

The system operates on a strict unidirectional data flow. Circular dependencies are prohibited:

```mermaid
graph TD
    Client[Client Browser / Mobile App] -->|HTTP Request| Router[Router / Controller Layer]
    Router -->|Params / Validated DTO| Service[Service Layer]
    Service -->|Abstract Commands| Provider[Provider Abstraction Layer]
    Service -->|Raw Args| Repository[Repository Layer]
    Provider -->|API HTTP Calls| ExternalAPI[eSIM Go / OneGlobal]
    Repository -->|ORM Queries| PrismaClient[Prisma Client]
    PrismaClient -->|SQL Queries| DB[(PostgreSQL)]
```

- **Router/Controller** knows about the **Service**.
- **Service** knows about the **Repository** and the abstract **Provider Interface**.
- **Repository** knows about **Prisma** and **PostgreSQL**.
- **Provider Implementation** knows about external network APIs.

---

## 6. Request Lifecycle

The diagram below maps the step-by-step path an HTTP request travels from ingress to egress:

```
[ Client Request ]
        │
        ▼
┌────────────────────────────────────────────────────────┐
│ 1. Rate Limiting Middleware                            │ (Rejects if quota exceeded)
└────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────────────────┐
│ 2. CORS / Secure Headers Middleware                    │ (Attaches security & routing headers)
└────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────────────────┐
│ 3. Request Logger (Middleware)                         │ (Records timestamps and endpoints)
└────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────────────────┐
│ 4. JWT Verification Plugin                             │ (Extracts auth header and decodes token)
└────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────────────────┐
│ 5. Authorization / Role Guard                          │ (Rejects if token invalid or lacks access)
└────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────────────────┐
│ 6. Input Validator (TypeBox Schema)                    │ (Validates body and query parameters)
└────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────────────────┐
│ 7. Controller Handler Execution                        │ (Invokes corresponding Service layer)
└────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────────────────┐
│ 8. Service Business Logic / Provider Integration       │ (Orchestrates DB mutations & network calls)
└────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────────────────┐
│ 9. Repository Execution                                │ (Executes Prisma queries against Postgres)
└────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────────────────┐
│ 10. Standard Response Envelope Formatting              │ (Wraps return values in standard success JSON)
└────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────────────────┐
│ 11. Error Handler Middleware (if an exception occurs)  │ (Maps code errors to standard error envelopes)
└────────────────────────────────────────────────────────┘
        │
        ▼
[ Client Response ]
```

---

## 7. API and Security Standards

### Standard Success Response Envelope

All successful API requests must return a `200` or `201` status code with the payload structured as follows:

```json
{
  "success": true,
  "data": {
    "id": "8c5b36bd-89fb-4b5a-be7d-c23d06283db8",
    "name": "Japan Starter Plan",
    "priceCents": 1200
  }
}
```

### Standard Error Response Envelope

All failed requests (e.g., `400 Bad Request`, `401 Unauthorized`, `500 Internal Error`) return consistent structures containing details for validation or debugging:

```json
{
  "success": false,
  "message": "Invalid request parameters",
  "errors": [
    {
      "field": "email",
      "rule": "format",
      "message": "Must be a valid email address"
    }
  ]
}
```

### Security Checklist

1. **Password Security**: Passwords must be hashed using `bcrypt` (or Argon2 via Bun APIs) before writing to the database. Plaintext passwords must never be logged or stored.
2. **Access & Refresh Tokens**: Use short-lived JWT access tokens (15-minute expiry) in headers, and long-lived refresh tokens (7-day expiry) stored in HTTP-Only, Secure, SameSite=Strict cookies to prevent cross-site scripting (XSS) and cross-site request forgery (CSRF).
3. **Database Transactions**: Operations involving state change (e.g., debiting coupon usage, saving orders, and linking transactions) must execute inside a Prisma `$transaction` block to guarantee ACID compliance.
4. **Input Sanitation**: All controllers must explicitly define `body` and `query` validation constraints. Requests failing schema checks are rejected at the routing boundaries before executing database routines.
