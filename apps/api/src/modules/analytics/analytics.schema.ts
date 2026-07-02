import { t } from "elysia";

export type EventType =
  | "user_registered"
  | "plan_viewed"
  | "checkout_started"
  | "payment_completed"
  | "esim_provisioned"
  | "esim_activated"
  | "topup_completed";

export const TrackEventSchema = t.Object({
  name: t.Union([
    t.Literal("user_registered"),
    t.Literal("plan_viewed"),
    t.Literal("checkout_started"),
    t.Literal("payment_completed"),
    t.Literal("esim_provisioned"),
    t.Literal("esim_activated"),
    t.Literal("topup_completed")
  ]),
  userId: t.Optional(t.String()),
  anonymousId: t.Optional(t.String()),
  properties: t.Any(),
  traceId: t.Optional(t.String()),
  sessionId: t.Optional(t.String()),
  ipAddress: t.Optional(t.String()),
  userAgent: t.Optional(t.String()),
  countryCode: t.Optional(t.String())
});
