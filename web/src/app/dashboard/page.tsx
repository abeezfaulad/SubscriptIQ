import { createClient } from "../../lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardClient from "./dashboard-client";
import { toSubscription } from "../../lib/subscriptions";

export const instant = false;

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error || typeof data?.claims?.sub !== "string") {
    redirect("/login");
  }

  const email =
    typeof data.claims.email === "string"
      ? data.claims.email
      : "";

  const { data: rows, error: storageError } = await supabase
    .from("personal_subscriptions")
    .select("id,name,category,amount,billing_cycle,next_renewal_at,last_used_at,status")
    .order("next_renewal_at", { ascending: true });

  const initialSubscriptions = rows ? rows.map(toSubscription) : [];
  return <DashboardClient email={email} initialSubscriptions={initialSubscriptions} storageReady={!storageError} />;
}
