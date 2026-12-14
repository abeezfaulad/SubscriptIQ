import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import { updatePassword } from "../login/actions";

export const instant = false;

type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function ResetPasswordPage({ searchParams }: PageProps) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/forgot-password?error=invalid-link");
  }

  const params = await searchParams;
  const messages: Record<string, string> = {
    "weak-password": "Password must contain at least 8 characters.",
    "password-mismatch": "The passwords do not match.",
    "update-failed": "Password update failed. Please try again.",
  };
  const message = params.error ? messages[params.error] ?? "Something went wrong. Please try again." : "";

  return (
    <main className="auth-page">
      <section className="auth-card">
        <header className="auth-header">
          <div className="auth-logo" aria-hidden="true">S</div>
          <h1>SubscriptIQ</h1>
          <p>Account security</p>
        </header>
        <div className="auth-content">
          <h2>Create a new password</h2>
          <p>Choose a new password for your SubscriptIQ account.</p>
          {message && <p className="auth-message error" role="alert">{message}</p>}
          <form className="auth-form" action={updatePassword}>
            <label htmlFor="password">New password</label>
            <input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" />
            <label htmlFor="confirmPassword">Confirm new password</label>
            <input id="confirmPassword" name="confirmPassword" type="password" minLength={8} required autoComplete="new-password" />
            <button className="auth-button primary" type="submit">Update password</button>
          </form>
        </div>
      </section>
    </main>
  );
}
