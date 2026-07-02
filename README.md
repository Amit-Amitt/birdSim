# 🕊️ BirdSIM Monorepo Local Setup Guide

Welcome to the BirdSIM platform development environment. This monorepo houses the complete stack for the BirdSIM eSIM marketplace, built with high-performance tools and a modern architecture.

---

## 🏗️ Monorepo Architecture

This project is configured as a Turborepo monorepo:

*   **`apps/web`**: Next.js 15 customer facing client and admin panel dashboard.
*   **`apps/api`**: ElysiaJS REST API server powered by Bun.
*   **`packages/db`**: Prisma schema client and database integrations.
*   **`packages/types`**: Shared TypeScript declarations.

---

## ⚡ Prerequisites

Before running the application locally, ensure you have the following installed:

1.  **Bun**: Ensure you have Bun installed (`v1.3.14` or later).
    ```bash
    curl -fsSL https://bun.sh/install | bash
    ```
2.  **PostgreSQL Database**: Access to a PostgreSQL instance (such as Neon, AWS RDS, or a local Docker Postgres database).

---

## 🚀 Quick Start (Local Setup)

Follow these steps to configure and run the BirdSIM stack on your local machine:

### 1. Clone & Install Dependencies
Run the following command at the root of the workspace to install monorepo dependencies:
```bash
bun install
```

### 2. Configure Environment Variables
Copy the configuration template to an active environment file:
```bash
cp .env.example .env
```
Open the newly created `.env` file and customize the variables:
*   `DATABASE_URL`: Your PostgreSQL connection string.
*   `JWT_SECRET`: Security token for the Elysia API.
*   `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET`: API keys for payment sandbox processing.
*   `RESEND_API_KEY`: API key for transaction and confirmation emails.
*   `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN`: SMS delivery tokens.

### 3. Generate Prisma Database Client
Generate the type-safe Prisma client:
```bash
bun run db:generate
```

### 4. Sync Database Schema
Deploy the database tables to your active PostgreSQL server instance:
```bash
bun run db:push
```

### 5. Start Development Servers
Start Next.js (web frontend) and Elysia (backend API) simultaneously:
```bash
bun run dev
```
By default:
*   The **Next.js Web Client** will be accessible at: `http://localhost:3000`
*   The **Elysia API Server** will run at: `http://localhost:3001`
*   The **API Interactive Swagger Documentation** is available at: `http://localhost:3001/swagger`

---

## 🛠️ Useful Commands

Manage the monorepo from the root directory using these helper scripts:

| Command | Action |
| :--- | :--- |
| `bun run dev` | Runs both backend and frontend applications concurrently with hot-reloading |
| `bun run build` | Builds all packages and compiles optimized production assets |
| `bun run lint` | Inspects and lints code quality across all workspaces |
| `bun run format` | Standardizes codebase styling rules using Prettier |
| `bun run db:generate` | Builds type-safe Prisma database client models |
| `bun run db:push` | Synchronizes local database schema schema directly with active db |

---

## 📊 Observability & Monitoring Dashboard
To access the metrics and telemetry dashboard, navigate to:
```
http://localhost:3000/admin
```
This dashboard monitors real-time transaction volumes, eSIM checkout conversions, latency parameters for active carriers, and CPU/memory statistics.
