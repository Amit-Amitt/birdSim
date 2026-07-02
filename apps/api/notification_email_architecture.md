# BirdSIM Email Delivery, QR Distribution & Notification Architecture

This document defines the Email Delivery, Secure QR Distribution, and Notification System Architecture for BirdSIM.

---

## 1. Notification Architecture

To keep notification services independent of any single channel or provider, we implement a **Provider Abstraction Layer**. This allows adding new channels (e.g. In-App, WhatsApp, SMS, Push notifications) without modifying the core business logic.

```typescript
export type NotificationChannel = "EMAIL" | "SMS" | "WHATSAPP" | "PUSH" | "IN_APP";

export interface NotificationPayload {
  recipient: string; // email address, phone number, or userId
  title: string;
  body: string;
  templateId?: string;
  variables?: Record<string, string>;
  metadata?: Record<string, any>;
}

export interface NotificationProvider {
  /**
   * Identifies which channel this provider handles
   */
  getChannel(): NotificationChannel;

  /**
   * Dispatches the notification message to the recipient
   */
  send(
    payload: NotificationPayload,
  ): Promise<{ success: boolean; providerMessageId?: string; error?: string }>;
}
```

### Routing Factory Architecture:

```
NotificationService
   ↓
[NotificationRouter] (Matches preferences & selects active channels)
   ↓
┌───────────────────────┬────────────────────────┐
EmailProvider      WhatsAppProvider         PushProvider
 (Resend)             (Twilio)                (FCM)
```

---

## 2. QR Distribution Workflow

eSIM QR Codes contain sensitive activation profiles. Directly exposing raw image URLs on public servers is insecure. BirdSIM uses **secure signed URLs** to distribute QR codes.

```mermaid
sequenceDiagram
    participant User as User Browser
    participant App as Next.js Web Client
    participant Auth as Elysia API Gateway
    participant S3 as Private Storage (AWS S3/GCS)

    User->>App: Click "Download QR Code" (Authenticated Session)
    App->>Auth: GET /api/esims/:id/qr-download-link (JWT Token)
    Auth->>Auth: Verify user ownership of eSIM
    Auth->>Auth: Generate Cryptographic Signature (HMAC)
    Auth->>Auth: Create Signed Download URL (Expires in 15 mins)
    Auth-->>App: Return { downloadUrl: "https://storage.birdsim.com/qr/..." }
    App-->>User: Redirect / Trigger download link
    User->>S3: GET /qr/... (with signature params)
    S3->>S3: Validate Signature & Expiry
    alt URL Valid
        S3-->>User: Download QR Code Image
    else URL Invalid / Expired
        S3-->>User: 403 Forbidden
    end
```

### QR Distribution Policies:

- **No Direct Access**: Public access is disabled on the S3/storage buckets holding the QR codes.
- **Signed URLs**: All image assets require HMAC signatures (`?signature=...&expires=...`).
- **Short-Lived Expiration**: Download links expire exactly 15 minutes after generation.

---

## 3. Email Queue Architecture

Email dispatching runs asynchronously inside a background worker queue to avoid blocking checkout processes.

```mermaid
stateDiagram-v2
    [*] --> PENDING : Event Dispatched
    PENDING --> QUEUED : Push to Redis Queue
    QUEUED --> PROCESSING : Worker takes job
    PROCESSING --> SENT : Resend API Success
    PROCESSING --> RETRYING : Rate Limit (429) or Network Timeout
    RETRYING --> QUEUED : Backoff Delay
    RETRYING --> FAILED : Max attempts (3) exceeded
    FAILED --> DLQ : Move to Dead Letter Queue (DLQ)
    SENT --> [*]
    FAILED --> [*]
```

### Queue Implementation Policies:

1. **Idempotency**: Every dispatch job has an `idempotencyKey` based on the event and order ID to prevent sending duplicate emails.
2. **Rate Limit Handling**: The Resend provider respects `429 Too Many Requests` responses and automatically spaces out retry attempts.
3. **Dead Letter Queue (DLQ)**: Failed notifications are stored for admin review and can be manually triggered to resend.

---

## 4. Database Design (Prisma Schemas)

The following tables are added to the Prisma schema to track notification preferences and logs:

```prisma
enum NotificationStatus {
  PENDING
  QUEUED
  SENT
  DELIVERED
  FAILED
  OPENED
  CLICKED
}

model NotificationLog {
  id           String             @id @default(uuid()) @db.Uuid
  userId       String             @map("user_id") @db.Uuid
  user         User               @relation(fields: [userId], references: [id])
  channel      NotificationChannel
  status       NotificationStatus @default(PENDING)
  recipient    String
  title        String
  body         String
  providerId   String?            @map("provider_id") // ID returned by Resend/Twilio
  errorDetails String?            @map("error_details")
  sentAt       DateTime?          @map("sent_at")
  deliveredAt  DateTime?          @map("delivered_at")
  openedAt     DateTime?          @map("opened_at")
  clickedAt    DateTime?          @map("clicked_at")
  createdAt    DateTime           @default(now()) @map("created_at")
  updatedAt    DateTime           @updatedAt @map("updated_at")

  @@index([userId])
  @@index([status])
  @@map("notification_logs")
}

model NotificationTemplate {
  id         String   @id @default(uuid()) @db.Uuid
  key        String   @unique // e.g. "welcome_email", "esim_delivered"
  subject    String
  htmlBody   String   @map("html_body") // HTML template content with variables e.g. {{name}}
  textBody   String?  @map("text_body")
  createdAt  DateTime @default(now()) @map("created_at")
  updatedAt  DateTime @updatedAt @map("updated_at")

  @@map("notification_templates")
}

model UserPreference {
  id                String   @id @default(uuid()) @db.Uuid
  userId            String   @unique @map("user_id") @db.Uuid
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  marketingEmails   Boolean  @default(true) @map("marketing_emails")
  transactionalSms  Boolean  @default(false) @map("transactional_sms")
  usageAlerts       Boolean  @default(true) @map("usage_alerts")
  expirationAlerts  Boolean  @default(true) @map("expiration_alerts")
  createdAt         DateTime @default(now()) @map("created_at")
  updatedAt         DateTime @updatedAt @map("updated_at")

  @@map("user_preferences")
}
```

---

## 5. Service Layer Design

### 1. NotificationService

- `dispatch(userId, eventKey, variables)`: Validates user notification preferences, loads the corresponding template, builds the final message content, and adds the job to the queue.

### 2. EmailService

- `sendTransactional(email, subject, htmlContent)`: Interacts directly with the Resend SDK.
- `trackDelivery(providerMessageId, status)`: Receives webhooks from Resend to update local logs with delivery status (e.g. `DELIVERED`, `OPENED`, `CLICKED`).

### 3. QRCodeService

- `generateSignedUrl(esimId, userId)`: Generates short-lived, authenticated download links for the target eSIM QR Code image.

### 4. PreferenceService

- `update(userId, preferences)`: Updates user settings (e.g., opting out of marketing or usage alerts).

---

## 6. Repository Layer Design

### 1. NotificationLogRepository

- `log(data)`: Creates a new notification log entry.
- `updateStatus(id, status, errorDetails?)`: Updates delivery status.
- `getByUserId(userId)`: Fetches log history for a user.

### 2. PreferenceRepository

- `getByUserId(userId)`: Queries user preference flags.
- `update(userId, data)`: Modifies preference records.

---

## 7. Event Architecture & Definitions

Events are pushed to the background queue using structured schemas:

```typescript
export interface EventMap {
  "user.registered": { userId: string; email: string; name: string };
  "email.verify": { userId: string; email: string; token: string };
  "password.reset": { userId: string; email: string; token: string };
  "order.confirmed": { userId: string; orderId: string; amount: number; planName: string };
  "esim.delivered": {
    userId: string;
    orderId: string;
    iccid: string;
    qrCodeUrl: string;
    activationCode: string;
  };
  "usage.low": { userId: string; esimId: string; remainingPercent: number; remainingBytes: bigint };
  "esim.expires_soon": { userId: string; esimId: string; daysRemaining: number };
}
```

---

## 8. Security Strategy

1. **HMAC Signed URLs**: QR download links use SHA-256 signatures containing user context, expiration times, and the file path.
2. **Ownership Validation**: Before generating signed links, the system verifies that the requesting user's ID matches the owner of the target eSIM in the database.
3. **Internal ID Masking**: Public-facing links use public key hashes or UUIDs, preventing attackers from accessing other users' files by scanning sequential IDs.
4. **Preference Checks**: Marketing and non-essential notification triggers are filtered against the user's `UserPreference` flags before queue scheduling.

---

## 9. Admin Management Design

The backend supports administrative actions for monitoring and auditing delivery issues:

- **Resend Notification API**: `POST /admin/notifications/:id/resend` fetches the log entry, recreates the job, and pushes it back to the active queue.
- **Failed Queue Dashboard**: Reads from the Dead Letter Queue database table to display failures grouped by provider error codes.
- **Manual Provisioning Override**: Allows admins to trigger a notification bypass, sending activation details via alternative channels (e.g., SMS) if email delivery fails.

---

## 10. Folder Structure Spec

```
apps/api/src/
├── modules/
│   ├── notifications/
│   │   ├── notifications.controller.ts    # Elysia API endpoints (preferences & resend)
│   │   ├── notifications.service.ts       # Router and template parser
│   │   ├── notifications.repository.ts    # Prisma logs and preference queries
│   │   ├── notifications.worker.ts        # Redis job processor
│   │   │
│   │   └── providers/                     # Notification channel adapters
│   │       ├── resend.provider.ts
│   │       └── twilio-whatsapp.provider.ts
│   │
│   └── templates/                         # React Email component layouts
│       ├── layouts/
│       ├── components/
│       └── templates/
│           ├── welcome.template.tsx
│           ├── esim-delivered.template.tsx
│           └── low-usage.template.tsx
```

Notification systems are kept separate from billing and eSIM provisioning modules to ensure a modular architecture.
