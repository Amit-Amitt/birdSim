# BirdSIM Database Architecture Documentation

This document explains the database design decisions, relationship mappings, performance indexing, future schema upgrades, and deployment migration strategy for BirdSIM.

---

## 1. Database Architecture & Design Decisions

### Data representation

1. **Currency/Money**: All monetary fields (e.g., `price` on Plan, `totalAmount` on Order, `rewardAmount` on Referral, `totalEarnings` on Affiliate, and `amount` on Transaction) are represented as **integers in cents** (e.g., `$10.00` is stored as `1000`). This completely eliminates JavaScript float inaccuracies.
2. **Data Sizes**: Plan `dataAmount` is stored as an **integer in Megabytes (MB)** (e.g., 5GB is stored as `5120`). This makes unit display conversions precise and simple.
3. **Identifiers**: All IDs use **UUID v4** configurations mapping to standard Postgres `uuid` columns. This prevents integer enumeration attacks and facilitates offline generation.
4. **Timestamps & Case Formatting**: All tables and columns map to PostgreSQL `snake_case` using Prisma's `@@map` and `@map`. Every transactional model includes custom mappings for `created_at` and `updated_at`.

---

## 2. Entity Relationship Diagram (ERD) Description

The database relationships are structured around core ecommerce and telecom entities:

### Geolocations & Plans

- **Country** and **Region**: A `Plan` has optional `countryId` and `regionId` foreign keys (configured as `SetNull` on delete). If a plan applies to a single country (e.g., _Japan 5GB_), `countryId` is populated; if it represents a grouping (e.g., _Europe 20GB_), `regionId` is populated.

### Orders, Transactions & eSIMs

- **User & Orders**: A `User` can place many `Orders`. An order has a `Restrict` deletion block so that orders cannot be orphaned.
- **Orders & Transactions**: Multiple payments can be attempted for an order. A `Transaction` is logged to record Stripe or PayPal operations, mapping to `PAYMENT`, `REFUND`, or `TOPUP`. Deleting an order sets the transaction's reference to null (`SetNull`) while preserving the financial ledger entry.
- **Orders & eSIMs**: Completing an order provisions an `ESim` record containing the vendor telemetry (`iccid`, `qrCodeUrl`, and `activationCode`). An eSIM belongs to a User (`Cascade` on user deletion) and is bound to the provisioning Order (`Restrict` on order deletion).
- **eSIMs & TopUps**: Users can replenish active eSIMs by creating a `TopUp` order.

### Marketing, Coupons & Referrals

- **Coupons**: An order can reference a `Coupon` for discounts.
- **Referrals**: Tracks invitation reward cycles. A self-referencing style relation links a `referrerId` (the inviting user) and a `referredUserId` (the invited user, configured with a `@unique` constraint so a user can only be referred once).
- **Affiliates**: High-volume referrers can register as an `Affiliate`, linking a unique custom `referralCode` to their profile.

---

## 3. Performance Indexing Strategy

Prisma automatically indexes `@unique` and `@id` columns. To ensure fast lookups under heavy user volume, the following additional composite and single indexes are implemented:

- `plans`: Indexed on `country_id` and `region_id` to speed up regional product listings.
- `orders`: Indexed on `user_id` and `plan_id` to accelerate customer order history queries.
- `esims`: Indexed on `user_id` and `order_id` to quickly load active lines on user dashboards.
- `topups`: Indexed on `esim_id` to query data replenishment history.
- `referrals`: Indexed on `referrer_id` to load user reward stats.
- `transactions`: Indexed on `user_id` and `order_id` to build user receipts and ledger lists.

---

## 4. Future Table Proposals

For future startup growth, we suggest adding the following tables:

### Provider Integrations (`provider_integrations`)

Stores eSIM API vendor configurations dynamically rather than hardcoding credentials:

```prisma
model ProviderIntegration {
  id           String   @id @default(uuid()) @db.Uuid
  name         String   @unique // e.g. "Joytel", "Singtel"
  apiUrl       String   @map("api_url")
  apiKey       String   @map("api_key")
  apiSecret    String?  @map("api_secret")
  isActive     Boolean  @default(true) @map("is_active")
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")
}
```

### Audit Logs (`audit_logs`)

Tracks administrative changes for security compliance:

```prisma
model AuditLog {
  id         String   @id @default(uuid()) @db.Uuid
  userId     String   @map("user_id") @db.Uuid
  action     String   // e.g. "UPDATE_PLAN", "REFUND_ORDER"
  entityName String   @map("entity_name") // e.g. "Plan", "Order"
  entityId   String   @map("entity_id")
  oldValues  Json?    @map("old_values")
  newValues  Json?    @map("new_values")
  ipAddress  String?  @map("ip_address")
  createdAt  DateTime @default(now()) @map("created_at")
}
```

### Notifications (`notifications`)

Tracks communication history and read states:

```prisma
model Notification {
  id        String   @id @default(uuid()) @db.Uuid
  userId    String   @map("user_id") @db.Uuid
  title     String
  body      String
  type      String   // e.g. "EMAIL", "SMS", "IN_APP"
  status    String   // e.g. "PENDING", "SENT", "FAILED"
  isRead    Boolean  @default(false) @map("is_read")
  createdAt DateTime @default(now()) @map("created_at")
}
```

### API Keys (`api_keys`)

Allows partner servers to authenticate directly:

```prisma
model ApiKey {
  id        String    @id @default(uuid()) @db.Uuid
  userId    String    @map("user_id") @db.Uuid
  name      String    // e.g. "Partner XYZ Integration"
  keyHash   String    @unique @map("key_hash")
  expiresAt DateTime? @map("expires_at")
  isActive  Boolean   @default(true) @map("is_active")
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")
}
```

---

## 5. Migration Strategy

To support continuous delivery and avoid downtime, BirdSIM will adopt a two-phase database update strategy:

### A. Local Development

1. Run local postgres container via Docker.
2. Deploy changes and generate typescript typings locally using:
   ```bash
   bun run db:generate
   ```
3. Use light migrations in early-stage sandbox development:
   ```bash
   bun run db:push
   ```
   _Note: In production environments, never use push commands that can lead to data loss._

### B. Production CI/CD Pipelines

1. **Creation**: When changes are finalized, generate a SQL migration file in development:
   ```bash
   bunx prisma migrate dev --name init_esim_schema
   ```
   This creates a file in `/packages/db/prisma/migrations/`. Commit this migration file to git.
2. **Review**: Check SQL files for schema-breaking alterations (e.g., dropping columns, changing types).
3. **Execution**: Run migrations automatically during deployment pipelines (e.g., GitHub Actions, AWS CodeBuild) _before_ the new application containers boot:
   ```bash
   bunx prisma migrate deploy
   ```
   This executes pending migrations safely using a transaction block.
