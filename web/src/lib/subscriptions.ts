export type BillingCycle = "Monthly" | "Yearly";
export type SubscriptionStatus = "Active" | "Trial" | "Past due" | "Cancelled";

export type Subscription = {
  id: string;
  name: string;
  category: string;
  amount: number;
  cycle: BillingCycle;
  nextRenewal: string;
  lastUsed: string;
  status: SubscriptionStatus;
};

export type SubscriptionInput = Omit<Subscription, "id">;

export function toSubscription(row: {
  id: string;
  name: string;
  category: string;
  amount: number | string;
  billing_cycle: string;
  next_renewal_at: string;
  last_used_at: string | null;
  status: string;
}): Subscription {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    amount: Number(row.amount),
    cycle: row.billing_cycle === "yearly" ? "Yearly" : "Monthly",
    nextRenewal: row.next_renewal_at,
    lastUsed: row.last_used_at ?? "",
    status: row.status === "trial" ? "Trial" : row.status === "past_due" ? "Past due" : row.status === "cancelled" ? "Cancelled" : "Active",
  };
}
