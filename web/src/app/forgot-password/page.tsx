import Link from "next/link";
import { requestPasswordReset } from "../login/actions";

export const instant = false;

type PageProps = {
  searchParams: Promise<{
    sent?: string;
    error?: string;
  }>;
};

export default async function ForgotPasswordPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <main className="auth-page">
      <section className="auth-card">
        <header className="auth-header">
          <div className="auth-logo" aria-hidden="true">S</div>
          <h1>SubscriptIQ</h1>
          <p>Account access</p>
        </header>
        <div className="auth-content">
          <h2>Forgot your password?</h2>
          <p>Enter your email address and we&apos;ll send you a secure reset link.</p>
          {params.sent === "1" && (
            <p className="auth-message success" role="status">
              If an account exists for this email, password reset instructions have been sent.
            </p>
          )}
          {params.error && (
            <p className="auth-message error" role="alert">
              {params.error === "invalid-link"
                ? "This reset link is invalid or expired. Request another one."
                : "We couldn't process your request. Please try again."}
            </p>
          )}
          <form className="auth-form" action={requestPasswordReset}>
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" placeholder="you@example.com" required autoComplete="email" />
            <button className="auth-button primary" type="submit">Send reset link</button>
          </form>
        </div>
        <footer className="auth-footer"><Link href="/login">Back to sign in</Link></footer>
      </section>
    </main>
  );
}
