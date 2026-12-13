"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "../../lib/supabase/server";
import type { Subscription, SubscriptionInput } from "../../lib/subscriptions";
import { toSubscription } from "../../lib/subscriptions";
import { createLegacyImportIds } from "../../lib/legacy-import-ids.mjs";

const columns = "id,name,category,amount,billing_cycle,next_renewal_at,last_used_at,status";

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validate(input: SubscriptionInput): string | null {
  if (!input || typeof input !== "object") return "Invalid subscription data.";
  if (typeof input.name !== "string" || !input.name.trim() || input.name.trim().length > 80) return "Enter a service name between 1 and 80 characters.";
  if (typeof input.category !== "string" || !input.category.trim() || input.category.trim().length > 60) return "Enter a valid category.";
  if (typeof input.amount !== "number" || !Number.isFinite(input.amount) || input.amount <= 0 || input.amount > 1_000_000_000) return "Enter a valid positive amount.";
  if (input.cycle !== "Monthly" && input.cycle !== "Yearly") return "Choose a supported billing cycle.";
  if (typeof input.nextRenewal !== "string" || !validDate(input.nextRenewal)) return "Enter a valid next renewal date.";
  if (typeof input.lastUsed !== "string" || (input.lastUsed !== "" && !validDate(input.lastUsed))) return "Enter a valid last-used date.";
  if (!["Active", "Trial", "Past due", "Cancelled"].includes(input.status)) return "Choose a supported status.";
  return null;
}

function validSubscriptionId(id: unknown): id is string {
  return typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
}

async function authenticatedClient() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { error: "Your session has expired. Please sign in again." as const };
  return { supabase, userId: data.user.id };
}

export async function createSubscription(input: SubscriptionInput): Promise<{ success: boolean; subscription?: Subscription; error?: string }> {
  const invalid = validate(input);
  if (invalid) return { success: false, error: invalid };
  const auth = await authenticatedClient();
  if ("error" in auth) return { success: false, error: auth.error };

  const { data, error } = await auth.supabase
    .from("personal_subscriptions")
    .insert({
      user_id: auth.userId,
      name: input.name.trim(),
      category: input.category.trim(),
      amount: input.amount,
      currency: "INR",
      billing_cycle: input.cycle === "Yearly" ? "yearly" : "monthly",
      next_renewal_at: input.nextRenewal,
      last_used_at: input.lastUsed || null,
      status: input.status === "Trial" ? "trial" : input.status === "Past due" ? "past_due" : input.status === "Cancelled" ? "cancelled" : "active",
    })
    .select(columns)
    .single();

  if (error || !data) return { success: false, error: "Could not save this subscription. Confirm that the SubscriptIQ database migration has been applied." };
  revalidatePath("/dashboard");
  return { success: true, subscription: toSubscription(data) };
}

export async function updateSubscription(id: string, updates: SubscriptionInput): Promise<{ success: boolean; subscription?: Subscription; error?: string }> {
  if (!validSubscriptionId(id)) return { success: false, error: "Invalid subscription identifier." };
  const invalid = validate(updates);
  if (invalid) return { success: false, error: invalid };
  const auth = await authenticatedClient();
  if ("error" in auth) return { success: false, error: auth.error };

  const { data, error } = await auth.supabase
    .from("personal_subscriptions")
    .update({
      name: updates.name.trim(),
      category: updates.category.trim(),
      amount: updates.amount,
      billing_cycle: updates.cycle === "Yearly" ? "yearly" : "monthly",
      next_renewal_at: updates.nextRenewal,
      last_used_at: updates.lastUsed || null,
      status: updates.status === "Trial" ? "trial" : updates.status === "Past due" ? "past_due" : updates.status === "Cancelled" ? "cancelled" : "active",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", auth.userId)
    .select(columns)
    .single();

  if (error || !data) return { success: false, error: "Could not update this subscription. It may have been removed or is no longer accessible." };
  revalidatePath("/dashboard");
  return { success: true, subscription: toSubscription(data) };
}

export async function deleteSubscription(id: string): Promise<{ success: boolean; error?: string }> {
  if (!validSubscriptionId(id)) return { success: false, error: "Invalid subscription identifier." };
  const auth = await authenticatedClient();
  if ("error" in auth) return { success: false, error: auth.error };

  const { error, count } = await auth.supabase
    .from("personal_subscriptions")
    .delete({ count: "exact" })
    .eq("id", id)
    .eq("user_id", auth.userId);

  if (error) return { success: false, error: "Could not remove this subscription." };
  if (count === 0) return { success: false, error: "This subscription was not found in your account." };
  revalidatePath("/dashboard");
  return { success: true };
}

export async function importLegacySubscriptions(records: SubscriptionInput[]): Promise<{ success: boolean; subscriptions?: Subscription[]; error?: string }> {
  if (!Array.isArray(records) || records.length === 0 || records.length > 250) {
    return { success: false, error: "Choose between 1 and 250 valid browser records to import." };
  }
  for (const record of records) {
    const invalid = validate(record);
    if (invalid) return { success: false, error: invalid };
  }
  const auth = await authenticatedClient();
  if ("error" in auth) return { success: false, error: auth.error };

  const importIds = createLegacyImportIds(auth.userId, records);
  const payload = records.map((record, index) => ({
    id: importIds[index],
    user_id: auth.userId,
    name: record.name.trim(),
    category: record.category.trim(),
    amount: record.amount,
    currency: "INR",
    billing_cycle: record.cycle === "Yearly" ? "yearly" : "monthly",
    next_renewal_at: record.nextRenewal,
    last_used_at: record.lastUsed || null,
    status: record.status === "Trial" ? "trial" : record.status === "Past due" ? "past_due" : record.status === "Cancelled" ? "cancelled" : "active",
  }));

  const { data, error } = await auth.supabase
    .from("personal_subscriptions")
    .upsert(payload, { onConflict: "id", ignoreDuplicates: true })
    .select(columns);

  if (error || !data) return { success: false, error: "The previous browser records could not be imported. Your local copy has been kept unchanged." };
  revalidatePath("/dashboard");
  return { success: true, subscriptions: data.map(toSubscription) };
}
