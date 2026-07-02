# BirdSIM Customer Dashboard & eSIM Management Architecture

This document defines the Customer Dashboard and eSIM Management System Architecture for BirdSIM.

---

## 1. Dashboard Architecture

The dashboard is designed as a responsive, dark-mode first SPA built inside a Next.js 15 App Router structure.

```
+--------------------------------------------------------------+
|                           Sidebar                            |
|  +------------------+  +----------------------------------+  |
|  | BirdSIM Logo     |  | Header (Page Title, Profile Menu) |  |
|  |                  |  +----------------------------------+  |
|  | - Overview       |  |                                  |  |
|  | - My eSIMs       |  |          MAIN CONTENT            |  |
|  | - Orders         |  |                                  |  |
|  | - Notifications  |  |                                  |  |
|  | - Settings       |  |                                  |  |
|  +------------------+  +----------------------------------+  |
+--------------------------------------------------------------+
```

### Visual Styling Specs:

- **Background**: Dark mode default (`#0B0F19` slate-dark/neutral).
- **Cards**: Glassmorphic styling with thin border borders (`border-white/10`) and background blurs (`backdrop-blur-md bg-slate-900/60`).
- **Accent Details**: Clean gradients utilizing `#0052CC` and `#00C2FF` to highlight active tabs.

---

## 2. Route Structure

BirdSIM utilizes Next.js 15 App Router's directory structure. All customer dashboard routes are nested under a protected `(dashboard)` route group:

```
apps/web/src/app/(dashboard)/
├── layout.tsx                # Sidebar, Navigation, and Auth validation guards
├── page.tsx                  # Dashboard Overview widget container
│
├── esims/
│   ├── page.tsx              # eSIM cards listing grid
│   └── [id]/
│       ├── page.tsx          # eSIM detail controls (Usage, QR download, Top-ups)
│       └── loading.tsx       # Detail skeletons fallback
│
├── orders/
│   ├── page.tsx              # Order log table
│   └── [id]/
│       └── page.tsx          # Order pricing invoice detail
│
├── notifications/
│   └── page.tsx              # Notification feed list
│
├── profile/
│   └── page.tsx              # User profile avatar, email verification statuses
│
└── settings/
    └── page.tsx              # Notifications preferences and security options
```

---

## 3. API Architecture

ElysiaJS endpoints mapped to feed the dashboard UI components:

### 1. Dashboard Widget Hub

- **GET `/api/dashboard/overview`**: Aggregates usage metrics, total count of active eSIMs, upcoming expirations, and the 3 most recent orders.

### 2. eSIM Management

- **GET `/api/esims`**: Returns list of purchased eSIMs.
- **GET `/api/esims/:id`**: Returns specific eSIM activation details.
- **GET `/api/usage/:id`**: Contacts providers via cache to query remaining data/validity metrics.
- **POST `/api/esims/:id/refresh`**: Triggers immediate provider API usage query.

### 3. Orders & Billing

- **GET `/api/orders`**: Fetches user order history.
- **GET `/api/orders/:id`**: Fetches detail parameters for an order.

### 4. Notifications

- **GET `/api/notifications`**: Lists user's in-app notification logs.
- **PATCH `/api/notifications/:id/read`**: Marks specific notification logs as read.

---

## 4. React Query Strategy

### Hook Definitions

- **`useDashboard()`**: Queries GET `/dashboard/overview`.
- **`useESims()`**: Queries GET `/esims` (StaleTime: 5 mins).
- **`useESim(id)`**: Queries GET `/esims/:id` (StaleTime: 2 mins).
- **`useUsage(id)`**: Queries GET `/usage/:id` (StaleTime: 1 min).
- **`useOrders()`**: Queries GET `/orders` (StaleTime: 10 mins).
- **`useNotifications()`**: Queries GET `/notifications`.

### Cache Invalidation Policies

- **`refreshUsageMutation`**: Calls `POST /esims/:id/refresh`. On success, invalidates `["usage", id]` and `["esim", id]`.
- **`markReadMutation`**: Optimistically updates `useNotifications` local state and issues PATCH `/notifications/:id/read` in the background.

---

## 5. Component System

BirdSIM features modular components styled using shadcn/ui primitives:

- **`DashboardLayout`**: Sidebar skeleton, responsive navigation toggles, header wrappers.
- **`Sidebar`**: Left navigation link items with route highlights.
- **`StatCard`**: Overview metrics component (Data Remaining, Active eSIMs count).
- **`ESimCard`**: Destination badge, progress bar indicating remaining data, expiry status.
- **`QRCodeViewer`**: Display of LPA codes, installation tutorials, and download links.
- **`OrderTable`**: Sortable table displaying order entries and invoice links.
- **`NotificationList`**: Alerts feed supporting dismiss actions.
- **`LoadingSkeletons`**: Shimmer layouts matching card shapes for smooth loading transitions.

---

## 6. State Management Strategy

BirdSIM enforces a clean separation of concern between server and UI states:

| State Layer      | Framework   | Responsibilities                                                                |
| :--------------- | :---------- | :------------------------------------------------------------------------------ |
| **Server State** | React Query | API data caching, retries, optimistic updates, and background refetching.       |
| **UI State**     | Zustand     | Active sidebar expansion states, details modal triggers, and temporary filters. |

---

## 7. Security Architecture

1. **Route Guard Middleware**: `middleware.ts` intercepts requests to `/dashboard/*` to verify JWT session validity before rendering server components.
2. **Access Scopes**: The API gateway verifies that the authenticated user matches the owner of the requested eSIM/order parameters before returning details.
3. **Signed QR Downloads**: QR Code requests call signed endpoints to generate short-lived tokens, avoiding exposing raw file assets.

---

## 8. Performance Strategy

1. **React Server Components (RSC)**: Layout skeletons and navigation details are compiled as RSCs for fast initial loading.
2. **React Suspense & Loading Skeletons**: Dynamic elements (e.g. usage statistics) are wrapped in `<Suspense fallback={<UsageCardSkeleton />}>` components to stream content.
3. **Pagination & Lazy Loading**: eSIM and Order lists are paginated (10 per page) to optimize rendering speeds.

---

## 9. UX Flows

The diagram below details the customer journey from plan selection to eSIM activation:

```mermaid
sequenceDiagram
    participant User as Customer
    participant Page as Web Dashboard
    participant API as Elysia API Gateway
    participant Stripe as Stripe Checkout

    User->>Page: View Catalog & Click "Buy Now"
    Page->>API: POST /checkout/session
    API-->>Page: Return checkoutUrl
    Page->>Stripe: Redirect Customer
    Stripe->>Stripe: Process Payment Card
    Stripe-->>Page: Redirect back to /dashboard/orders
    Page->>API: GET /orders/:id (Polling Status)
    API-->>Page: Order COMPLETED (eSIM Provisioned)
    Page->>User: Display Activation QR Code
```

---

## 10. Folder Structure Spec

```
apps/web/src/
├── app/
│   └── (dashboard)/
│       ├── layout.tsx             # Shared dashboard wrapper
│       ├── page.tsx               # Overview dashboard widget
│       │
│       ├── esims/
│       │   ├── page.tsx           # eSIM card gallery
│       │   └── [id]/
│       │       └── page.tsx       # Detail panel (Usage metrics, QR, Top-up triggers)
│       │
│       └── orders/
│           └── page.tsx           # Customer orders grid
│
├── components/
│   ├── dashboard/
│   │   ├── sidebar.tsx
│   │   ├── stat-card.tsx
│   │   └── esim-card.tsx
│   │
│   └── shared/
│       ├── qr-viewer.tsx          # Renders QR codes and LPA details
│       └── skeleton-loader.tsx    # Shimmer loaders
│
└── hooks/
    ├── use-dashboard.ts           # React Query hook wrapper
    └── use-esims.ts               # eSIM collection query wrapper
```

Administrative dashboard pages are kept separate from the customer dashboard to ensure modularity.
