# BirdSIM Authentication and Authorization Architecture

This document outlines the production-ready authentication and authorization architecture designed for BirdSIM, spanning the Next.js frontend (Auth.js v5) and the ElysiaJS backend API.

---

## 1. Complete Folder Structure

Below is the directory map of the authentication components integrated into the monorepo:

```
birdsim/
├── apps/
│   ├── web/                     # Next.js App Router Frontend
│   │   └── src/
│   │       ├── auth.ts          # Auth.js (NextAuth v5) core configuration
│   │       ├── middleware.ts    # Frontend routing guards and page redirections
│   │       └── app/
│   │           ├── login/       # Login page & credentials/oauth actions
│   │           ├── register/    # Signup form & email registration trigger
│   │           ├── verify-email/# Captures verification tokens & validates accounts
│   │           ├── forgot-pwd/  # Triggers password reset email links
│   │           └── reset-pwd/   # Validates token & stores new password hashes
│   │
│   └── api/                     # ElysiaJS Backend API
│       └── src/
│           ├── plugins/
│           │   └── auth.plugin.ts # JWT verification & route context derivations
│           └── routes/
│               └── users.ts     # Protected routes calling authorize() context checks
│
└── packages/
    └── db/
        └── prisma/
            └── schema.prisma    # User, Account, Session, VerificationToken, RefreshToken models
```

---

## 2. Prisma Models

The schema models support Credentials (email/password) and OAuth (Google) auth methods natively:

```prisma
model User {
  id            String    @id @default(uuid()) @db.Uuid
  name          String?
  email         String    @unique
  passwordHash  String?   @map("password_hash")
  avatar        String?   @map("avatar_url")
  role          Role      @default(USER)
  emailVerified DateTime? @map("email_verified")
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  accounts      Account[]
  sessions      Session[]
  refreshTokens RefreshToken[]

  // Business logic relations...
  @@map("users")
}

model Account {
  id                String  @id @default(uuid()) @db.Uuid
  userId            String  @map("user_id") @db.Uuid
  type              String
  provider          String
  providerAccountId String  @map("provider_account_id")
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(uuid()) @db.Uuid
  sessionToken String   @unique @map("session_token")
  userId       String   @map("user_id") @db.Uuid
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
  @@map("verification_tokens")
}

model RefreshToken {
  id        String   @id @default(uuid()) @db.Uuid
  token     String   @unique
  userId    String   @map("user_id") @db.Uuid
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime @map("expires_at")
  createdAt DateTime @default(now()) @map("created_at")

  @@index([userId])
  @@map("refresh_tokens")
}
```

---

## 3. JWT and Token Rotation Strategy

BirdSIM implements a dual-token JWT architecture to secure client-to-API communication:

### Access Tokens (Short-Lived)

- **Signature**: Signed with `HMAC-SHA256` using `JWT_SECRET`.
- **Payload**:
  ```json
  {
    "sub": "user-uuid",
    "email": "user@example.com",
    "role": "USER | ADMIN",
    "iat": 1719214735,
    "exp": 1719215635
  }
  ```
- **Expiration**: 15 minutes.
- **Client Storage**: In-memory React state (Frontend). Never stored in LocalStorage to prevent XSS theft.

### Refresh Tokens (Long-Lived & Rotated)

- **Signature**: High-entropy cryptographically secure random string.
- **Storage**: Stored as a hashed value in the PostgreSQL `RefreshToken` table and as an `HttpOnly`, `Secure`, `SameSite=Strict` cookie on the client.
- **Expiration**: 30 days.
- **Token Rotation (RTR - Refresh Token Rotation)**:
  - When the client requests a new Access Token using their Refresh Token, the server issues a **new** Access Token and a **new** Refresh Token.
  - The old Refresh Token is immediately deleted from the database.
  - **Replay Protection**: If a compromised Refresh Token is reused, the server detects that the token is no longer valid, invalidates all sessions and tokens associated with that User ID, and forces a full re-login.

---

## 4. Auth.js Configuration (Next.js 15)

Auth.js manages client sessions in the Next.js web application. It acts as an OAuth client for Google and coordinates credentials checking.

- **Prisma Adapter**: Writes OAuth accounts and database-linked sessions directly to the PostgreSQL database.
- **Google Provider**: Directs OAuth consent flows. Validates credentials, maps email payloads, and creates user records automatically for new sign-ups.
- **Credentials Provider**: Authenticates email and password queries, verifying passwords using `bcryptjs` and checking that `emailVerified` is populated before allowing access.
- **Callbacks**:
  - `jwt()`: Appends the custom database `id` and `role` to the JWT token payload.
  - `session()`: Exposes `session.user.id` and `session.user.role` to both Server Components and Client Components in the Next.js App Router.

---

## 5. ElysiaJS API Integration Strategy

The ElysiaJS backend API acts as a stateless resource server. It does not read NextAuth database sessions directly. Instead, it validates signed JWT Access Tokens passed in the HTTP `Authorization: Bearer <JWT>` header.

### The Auth Plugin (`auth.plugin.ts`)

The API uses a globally derived context plugin to authenticate requests and check roles:

- `getCurrentUser()`: Reads the Authorization header, validates the signature, check expiry, and queries the user table.
- `authenticate()`: Throws an `UNAUTHORIZED` (401) error if the token is missing/expired, or if the email is not verified (403).
- `authorize(role)`: Validates that the active user matches or exceeds the required role.
- **Global Error Handler**: Catches authentication errors (like `UNAUTHORIZED` or `FORBIDDEN`) and formats them into the standard error envelope.

---

## 6. Session Management Matrix

| Aspect            | Next.js Frontend (Auth.js)                          | ElysiaJS API Backend                                            |
| :---------------- | :-------------------------------------------------- | :-------------------------------------------------------------- |
| **Session Model** | Hybrid: JWT strategy containing profile parameters. | Stateless: Checked via cryptographically signed tokens.         |
| **Verification**  | Validated automatically by Auth.js middleware.      | Validated in the `authPlugin` using signature key verification. |
| **Token Refresh** | Handled through NextAuth session updating checks.   | Handled via POST `/auth/refresh` returning new token pairs.     |
| **Logout**        | Destroys cookies and clears local cache.            | Deletes the Refresh Token database row to invalidate state.     |

---

## 7. Request Flow Diagrams

### Email + Password Signup Flow

```
User             Next.js App            Elysia API             PostgreSQL
 │                    │                     │                      │
 ├─► Form Submit ────►│                     │                      │
 │   (Email/Pwd)      ├─► Hash Password ───►│                      │
 │                    │   & Generate Token  ├─► Insert User ──────►│
 │                    │                     │   (Pending Verification)│
 │                    │                     │                      │
 │                    │◄─ Send Mail Trigger─┼◄─ Done ──────────────┤
 │                    │   (via Resend)      │                      │
 ◄─ Show Check Email ─┤                     │                      │
```

### Access Token Refresh Flow (API Resource Request)

```
Client Client        Next.js Route          Elysia API             PostgreSQL
(In-Memory Token)      Handler               (Backend)              (Database)
 │                       │                       │                      │
 ├─► API Request ───────►│                       │                      │
 │   (Expired Access)    ├─► Forward Token ─────►│                      │
 │                       │                       │                      │
 │                       │◄─ 401 Unauthorized ───┤                      │
 │                       │                       │                      │
 ├─► Request New Token ─►│                       │                      │
 │   (Using Cookie Ref)  ├─► Request Refresh ───►│                      │
 │                       │   (POST /auth/refresh)├─► Validate Token ───►│
 │                       │                       │   (Delete Old Ref)   │
 │                       │                       │                      │
 │                       │                       ├─► Store New Ref ────►│
 │                       │◄─ Return New Pairs ───┼◄─ Done ──────────────┤
 │                       │   (Set-Cookie Ref)    │                      │
 ◄─ Retry Request ───────┤                       │                      │
```

---

## 8. Security Best Practices Checklist

1. **HttpOnly Cookies**: All Refresh Tokens are set with the `HttpOnly` flag so they cannot be accessed by client-side JavaScript. This mitigates XSS risks.
2. **Secure Flag**: Cookies are configured with the `Secure` attribute, ensuring they are only transmitted over encrypted HTTPS connections.
3. **SameSite=Strict**: Limits cookie transfers during cross-site requests, protecting users against Cross-Site Request Forgery (CSRF).
4. **Bcrypt Password Hashing**: Hashing credentials using Bcrypt with a salt factor of 12.
5. **Rate Limiting**: Apply rate-limiting configurations on `/login`, `/register`, `/forgot-password`, and `/reset-password` endpoints to prevent automated credential stuffing and brute-force attacks.
