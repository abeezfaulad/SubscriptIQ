import type { BillingCycle, Subscription } from "./subscriptions";

export function validateCurrencyAmount(amount: unknown): string | null;
export function amountToMinorUnits(amount: number): bigint;
export function monthlyEquivalentMinorUnits(amount: number, cycle: BillingCycle): bigint;
export function sumMonthlyEquivalentMinorUnits(items: readonly Subscription[]): bigint;
export function annualizedSpendMinorUnits(items: readonly Subscription[]): bigint;
export function formatInrMinorUnits(value: bigint): string;
