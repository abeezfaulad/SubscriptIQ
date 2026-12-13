import type { SubscriptionInput } from "./subscriptions";

export type LegacyParseResult =
  | { ok: true; records: SubscriptionInput[] }
  | { ok: false; message: string };

export function parseLegacySubscriptions(raw: string): LegacyParseResult;
