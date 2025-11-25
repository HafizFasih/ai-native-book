import React, { useState } from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import { authClient } from "@/lib/auth-client";
import styles from "./auth.module.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email,
        password,
        rememberMe,
        callbackURL: "/",
      });

      if (result.error) {
        setError(result.error.message || "Invalid email or password.");
        return;
      }

      window.location.href = "/";
    } catch (err) {
      console.error("Email login error:", err);
      setError("Failed to sign in. Check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider: "github" | "google") => {
    setError("");

    if (
      provider === "google" &&
      (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET)
    ) {
      setError("Google login is not configured. Please add Google OAuth credentials.");
      return;
    }

    authClient
      .signIn.social({
        provider,
        callbackURL: "/",
        errorCallbackURL: "/login?error=oauth",
        newUserCallbackURL: "/",
      })
      .catch((err) => {
        console.error(`${provider} login error:`, err);
        setError(`Failed to sign in with ${provider === "github" ? "GitHub" : "Google"}.`);
      });
  };

  return (
    <Layout title="Login" description="Login to access personalized content">
      <div className={styles.authContainer}>
        <div className={styles.authCard}>
          <div className={styles.authHeader}>
            <h1 className={styles.authTitle}>Welcome back</h1>
            <p className={styles.authSubtitle}>
              Sign in to unlock AI summaries and personalized lessons
            </p>
          </div>

          {error && <div className={styles.authError}>{error}</div>}

          <form onSubmit={handleEmailLogin} className={styles.authForm}>
            <div className={styles.formGroup}>
              <label htmlFor="email" className={styles.formLabel}>
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.formInput}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password" className={styles.formLabel}>
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={styles.formInput}
                placeholder="••••••••"
                required
              />
            </div>

            <div className={styles.formGroup} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label className={styles.formLabel} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 500 }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </label>
              <span style={{ fontSize: "0.85rem", color: "var(--ifm-color-emphasis-600)" }}>
                Password reset coming soon
              </span>
            </div>

            <button type="submit" disabled={loading} className={styles.submitButton}>
              {loading ? "Signing you in..." : "Sign In"}
            </button>
          </form>

          <div className={styles.divider}>
            <span className={styles.dividerText}>Or continue with</span>
          </div>

          <div className={styles.socialButtons}>
            <button
              type="button"
              onClick={() => handleSocialLogin("github")}
              className={styles.socialButton}
            >
              <i className="fab fa-github"></i>
              GitHub
            </button>
            <button
              type="button"
              onClick={() => handleSocialLogin("google")}
              className={styles.socialButton}
            >
              <i className="fab fa-google"></i>
              Google
            </button>
          </div>

          <div className={styles.authFooter}>
            <p>
              Need an account?{" "}
              <Link to="/signup" className={styles.authLink}>
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
