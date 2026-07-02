import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { swagger } from "@elysiajs/swagger";
import { apiRoutes } from "./routes";

const port = process.env.PORT || 3001;

const app = new Elysia()
  .use(cors())
  .use(
    swagger({
      documentation: {
        info: {
          title: "BirdSIM API Documentation",
          version: "1.0.0",
          description: "Backend REST API for BirdSIM eSIM startup",
        },
      },
    }),
  )
  .use(apiRoutes)
  .get("/health", () => ({ status: "ok", timestamp: new Date().toISOString() }))
  .listen(port);

console.log(
  `🚀 BirdSIM ElysiaJS API is running at http://${app.server?.hostname || "localhost"}:${port}`,
);
console.log(
  `📖 Swagger API documentation is available at http://${app.server?.hostname || "localhost"}:${port}/swagger`,
);

export type App = typeof app;
