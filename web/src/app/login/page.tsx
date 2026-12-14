
import Link from "next/link";
import {
  login,
  signup,
} from "./actions";

export const instant = false;

type PageProps = {
  searchParams: Promise<{
    error?: string;
    success?: string;
  }>;
};

const errorMessages: Record<string, string> = {
  "invalid-credentials": "Incorrect email or password.",
  "email-not-confirmed": "Please confirm your email before signing in.",
  "google": "Google sign-in failed. Please try again.",
  "confirmation": "Your confirmation link is invalid or expired. Please request another one.",
  "missing-email": "Please enter your email address.",
  "send-failed": "We couldn't send the password reset email.",
  "configuration": "Authentication configuration error.",
};

const successMessages: Record<string, string> = {
  "signup": "Account created! Check your email to confirm your account.",
  "password-updated": "Password updated successfully. Please sign in.",
};

export default async function LoginPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;

  const errorMessage = params.error
    ? errorMessages[params.error] ?? "Something went wrong. Please try again."
    : null;

  const successMessage = params.success
    ? successMessages[params.success] ?? null
    : null;

  return (
    <main className="auth-page">
      <section className="auth-card">
        <header className="auth-header">
          <div className="auth-logo">S</div>
          <h1>SubscriptIQ</h1>
          <p>Take control of your subscriptions.</p>
        </header>

        <div className="auth-content">
          <h2>Welcome back</h2>
          <p>Sign in or create your account.</p>

          {errorMessage && (
            <div className="auth-message error" role="alert">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="auth-message success" role="status">
              {successMessage}
            </div>
          )}

          {/* Email and password authentication */}
          <form className="auth-form">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />

            <div className="password-heading">
              <label htmlFor="password">Password</label>
              <Link href="/forgot-password">
                Forgot password?
              </Link>
            </div>

            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

            <button
              type="submit"
              formAction={login}
              className="auth-button primary"
            >
              Sign In
            </button>

            <button
              type="submit"
              formAction={signup}
              className="auth-button secondary"
            >
              Create Account
            </button>
          </form>

          

          {/* Google authentication */}
          
        </div>

        <footer className="auth-footer">
          <p>
            By continuing, you agree to use SubscriptIQ responsibly.
          </p>
        </footer>
      </section>

      <style>{`
        .auth-page{min-height:100vh;display:grid;place-items:center;padding:36px 18px;background:#f4f4ef;color:#202a25}
        .auth-card{width:100%;max-width:440px;padding:38px;border:1px solid #e4e8df;border-radius:12px;background:#fff;box-shadow:0 14px 42px #26372b0b}
        .auth-header{text-align:left;margin-bottom:34px}
        .auth-logo{width:38px;height:38px;display:grid;place-items:center;margin:0 0 17px;border-radius:8px;background:#285f4c;color:#fff;font:700 20px Georgia,serif}
        .auth-header h1{margin:0;color:#26342b;font:600 23px Georgia,serif;letter-spacing:-.4px}
        .auth-header p,.auth-content>p{color:#7b867d;font-size:13px;line-height:1.55}
        .auth-content h2{margin:0 0 5px;color:#26342b;font:600 25px Georgia,serif;letter-spacing:-.5px}
        .auth-form{display:flex;flex-direction:column;gap:11px;margin-top:25px}
        .auth-form label{font-size:11px;font-weight:700;color:#536157}
        .auth-form input{width:100%;box-sizing:border-box;padding:13px 14px;border:1px solid #dfe5dc;border-radius:7px;outline:none;background:#fff;color:#26342b;font-size:13px}
        .auth-form input:focus{border-color:#6c9b7a;box-shadow:0 0 0 3px #e8f1e8}
        .password-heading{display:flex;justify-content:space-between;align-items:center;margin-top:7px}
        .password-heading a{color:#32684f;font-size:11px;text-decoration:none}
        .password-heading a:hover{text-decoration:underline}
        .auth-button{width:100%;padding:13px;border:0;border-radius:7px;cursor:pointer;font-size:12px;font-weight:700}
        .primary{margin-top:10px;background:#285f4c;color:#fff}
        .secondary{border:1px solid #dfe5dc;background:#fff;color:#3f5045}
        .auth-button:hover{filter:brightness(.97)}
        .auth-message{padding:12px;margin-top:16px;border-radius:7px;font-size:12px}
        .error{background:#fbefeb;color:#9a5142}.success{background:#eef5ef;color:#3e6c4d}
        .auth-footer{margin-top:28px;text-align:left;color:#89938b;font-size:10px;line-height:1.5}
        @media(max-width:480px){.auth-card{padding:25px}}
`}</style>
    </main>
  );
}

