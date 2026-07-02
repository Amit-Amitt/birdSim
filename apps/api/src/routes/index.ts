import { Elysia } from "elysia";
import { authPlugin } from "../plugins/auth.plugin";
import { plansRoutes } from "./plans";
import { esimsRoutes } from "./esims";
import { usersRoutes } from "./users";
import { countriesRoutes } from "./countries";
import { regionsRoutes } from "./regions";
import { searchRoute } from "./search";
import { checkoutRoutes } from "./checkout";
import { webhooksRoutes } from "./webhooks";
import { analyticsRoutes } from "../modules/analytics/analytics.routes";
import { adminRoutes } from "./admin";

export const apiRoutes = new Elysia({ prefix: "/api" })
  .use(authPlugin)
  .use(plansRoutes)
  .use(esimsRoutes)
  .use(usersRoutes)
  .use(countriesRoutes)
  .use(regionsRoutes)
  .use(searchRoute)
  .use(checkoutRoutes)
  .use(webhooksRoutes)
  .use(analyticsRoutes)
  .use(adminRoutes);

