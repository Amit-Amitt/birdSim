# BirdSIM Checkout, Orders & Stripe Payment Architecture

This document defines the Checkout, Orders, and Stripe Payment Architecture for BirdSIM.

---

## 1. Order Lifecycle Diagram

The state machine below details the lifecycle of a BirdSIM order, from selection to completion or cancellation/refund:

```mermaid
stateDiagram-v2
    [*] --> PENDING : Select Plan & Initiate Checkout
    PENDING --> PAYMENT_PENDING : Redirect to Stripe Hosted Checkout
    PAYMENT_PENDING --> PAID : stripe webhook: checkout.session.completed
    PAYMENT_PENDING --> FAILED : stripe webhook: payment_failed / session expired
    PAYMENT_PENDING --> CANCELLED : User manually cancels checkout session

    PAID --> PROCESSING : Trigger eSIM Provisioning
    PROCESSING --> COMPLETED : eSIM Provisioned & QR Delivered
    PROCESSING --> FAILED : Provisioning API Error

    COMPLETED --> REFUNDED : Admin triggers Refund (Stripe Charge Refunded)
    FAILED --> [*]
    CANCELLED --> [*]
    REFUNDED --> [*]
```

### State Transitions Explanations:

1. **PENDING**: Order record created in database; Stripe checkout session details mapped.
2. **PAYMENT_PENDING**: Customer redirected to Stripe Hosted Page; waiting for payment authorization.
3. **PAID**: Stripe Checkout Session completed successfully; payment capture confirmed.
4. **PROCESSING**: eSIM provisioning sequence running asynchronously.
5. **COMPLETED**: eSIM details (ICCID, QR Code, Activation Profile) loaded; customer notified.
6. **FAILED**: Payment failed or eSIM provider API returned non-retryable errors.
7. **REFUNDED**: Stripe refund processed; order revoked.

---

## 2. Payment Lifecycle Diagram

This diagram charts Stripe payment lifecycle states and webhook triggers:

```mermaid
stateDiagram-v2
    [*] --> PENDING : Create Session
    PENDING --> SUCCESS : webhook: checkout.session.completed / payment_intent.succeeded
    PENDING --> FAILED : webhook: payment_intent.payment_failed
    SUCCESS --> REFUNDED : webhook: charge.refunded
    FAILED --> [*]
    REFUNDED --> [*]
```

---

## 3. Stripe Architecture

### Hosted Checkout Flow

Instead of collecting raw card details on-site, BirdSIM utilizes **Stripe Hosted Checkout Sessions** to reduce PCI compliance scopes.

### Stripe Metadata Mappings

Every Stripe Checkout Session contains metadata flags to ensure matching references:

- `userId`: UUID of the authenticated buyer.
- `orderId`: UUID of the local order record.
- `planId`: UUID of the plan.

### Coupon Support

- Stripe coupons are mapped to database-backed coupons.
- **Fixed Discount**: Stripe maps to `amount_off`.
- **Percentage Discount**: Stripe maps to `percent_off`.
- Applied prior to session creation; final amount sent to Stripe line items matches the recalculated price.

---

## 4. Webhook Architecture

Stripe sends webhook payloads asynchronously. BirdSIM processes these events under security constraints:

```mermaid
sequenceDiagram
    participant Stripe
    participant WebhookController
    participant WebhookService
    participant Database

    Stripe->>WebhookController: POST /payments/webhook (headers, rawBody)
    WebhookController->>WebhookController: Verify signature (constructEvent)
    alt Invalid Signature
        WebhookController-->>Stripe: 400 Bad Request
    else Valid Signature
        WebhookController->>WebhookService: processEvent(event)
        WebhookService->>Database: checkIdempotency(event.id)
        alt Event Already Processed
            WebhookService-->>WebhookController: Event Ignored (No-op)
        else New Event
            WebhookService->>Database: Log event.id & lock row
            WebhookService->>WebhookService: Execute business logic (paid/failed/refund)
            WebhookService->>Database: Commit order state & log transaction
        end
        WebhookController-->>Stripe: 200 OK
    end
```

### Webhook Security Requirements:

1. **Signature Verification**: Validated using `stripe.webhooks.constructEvent(rawBody, signature, webhookSecret)`.
2. **Idempotency**: Webhook events check a `ProcessedEvents` log table to prevent duplicate transaction credits.
3. **Retry Safety**: Webhook handler returns a `200 OK` status quickly, running provisioning queues asynchronously.

---

## 5. API Structure & Endpoint Mappings

### 1. Checkout Module

- **POST `/checkout`**: Starts session.
  - _Request Body_: `{ planId: string, couponCode?: string }`
  - _Response_: `{ success: true, data: { checkoutUrl: string, orderId: string } }`
- **POST `/checkout/apply-coupon`**: Validates code.
  - _Request Body_: `{ planId: string, couponCode: string }`
  - _Response_: `{ success: true, data: { discountAmount: number, finalAmount: number } }`

### 2. Order Module

- **POST `/orders`**: Manually locks cart.
  - _Request Body_: `{ planId: string, couponCode?: string }`
- **GET `/orders`**: Lists active user orders.
- **GET `/orders/:id`**: Gets order details.
- **POST `/orders/:id/cancel`**: User cancels pending orders.

### 3. Payment Module

- **POST `/payments/webhook`**: Stripe Webhook endpoint (Raw body parser required).
- **POST `/payments/refund`**: Admin-only refund.
  - _Request Body_: `{ orderId: string, reason: string }`

### 4. Transaction Module

- **GET `/transactions`**: User transaction logs.

---

## 6. Service Layer Design

### 1. CheckoutService

- `createCheckoutSession(userId, planId, couponCode)`: Coordinates plan lookup, coupon discount calculations, order logs, and Stripe Checkout Session calls.
- `calculateTotals(planPrice, coupon)`: Recalculates prices and returns totals.

### 2. OrderService

- `createPendingOrder(userId, planId, couponId, total)`: Creates a database order in `PENDING` state.
- `updateOrderStatus(orderId, status, paymentStatus)`: Updates order state.
- `cancelOrder(orderId, userId)`: Sets pending orders to `CANCELLED`.

### 3. PaymentService

- `processWebhookEvent(stripeEvent)`: Routes events (e.g. `checkout.session.completed`) to appropriate helper functions.
- `confirmOrderPayment(orderId, paymentIntentId)`: Sets order to `PAID`, logs a transaction, and triggers provisioning.
- `processRefund(orderId, reason)`: Calls Stripe Refund APIs, sets order state to `REFUNDED`, and logs a refund transaction.

### 4. CouponService

- `validateCoupon(code, userId)`: Verifies expiry dates, limits, and active status.
- `incrementCouponUsage(couponId)`: Tracks utilization stats.

---

## 7. Repository Layer Design

### 1. OrderRepository

- `create(data)`: Inserts a pending order.
- `getById(id)`: Fetches an order with related plan information.
- `getByUserId(userId)`: Lists user orders.
- `update(id, updates)`: Updates order properties.

### 2. TransactionRepository

- `log(data)`: Inserts payment or refund transaction logs.
- `getByUserId(userId)`: Fetches user transaction history.

### 3. CouponRepository

- `getByCode(code)`: Queries coupon parameters.
- `incrementUsage(id)`: Increments coupon usage count.

---

## 8. Frontend Flow & React Query Hooks

### Pages

- **`/checkout`**: Displays order summaries, coupon input fields, and the Stripe Checkout redirect button.
- **`/orders`**: Lists user purchases and order statuses.
- **`/orders/[id]`**: Detail view showing plan parameters and eSIM QR Code placeholders.

### Custom React Query Hooks

- **`useCheckout()`**: Triggers the checkout session generation endpoint.
- **`useApplyCoupon()`**: Submits coupon verification requests and updates the price breakdown UI.
- **`useOrders()`**: Fetches a list of the user's past purchases.
- **`useOrder(id)`**: Fetches details for a specific order.

---

## 9. Security Strategy

1. **Authentication Guard**: All endpoints (except the Stripe Webhook) require a valid JWT Bearer header.
2. **Duplicate Payment Prevention**:
   - Limits users to one active `PENDING` checkout session per plan at a time.
   - Saves unique Stripe idempotency keys (`Idempotency-Key`) when communicating with Stripe APIs.
3. **Webhook Verification**: Validates webhook request signatures using the `stripe-signature` header.
4. **Rate Limiting**: Limits order checkout session generation endpoints to 5 calls per minute per user to mitigate fraud risks.

---

## 10. Folder Structure Spec

```
apps/api/src/
├── modules/
│   ├── checkout/
│   │   ├── checkout.controller.ts     # Elysia route mappings
│   │   ├── checkout.service.ts        # Totals calculations & Stripe session creation
│   │   └── checkout.schema.ts         # Validation schemas
│   │
│   ├── orders/
│   │   ├── orders.controller.ts       # Elysia route mappings
│   │   ├── orders.service.ts          # Order cancellation & updates logic
│   │   └── orders.repository.ts       # Prisma order operations
│   │
│   └── payments/
│       ├── payments.controller.ts     # Webhooks & refund mappings
│       ├── payments.service.ts        # Stripe API calls & webhook event routing
│       └── payments.repository.ts     # Prisma payment logging
```

Josephson integration details are avoided, keeping the architecture focused on payments and order management.
