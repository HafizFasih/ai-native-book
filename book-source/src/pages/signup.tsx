import React, { useState } from "react";
import Layout from "@theme/Layout";
import { authClient } from "@/lib/auth-client";
import Link from "@docusaurus/Link";
import styles from "./auth.module.css";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.signUp.email({
        email,
        password,
        name,
      });

      if (result.error) {
        setError(result.error.message || "Failed to create account. Email may already be in use.");
      } else {
        // Redirect to home or dashboard after successful signup
        window.location.href = "/";
      }
    } catch (err) {
      setError("Failed to create account. Email may already be in use.");
      console.error("Signup error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGithubSignup = () => {
    console.log("GitHub signup button clicked");
    authClient.signIn.social({
      provider: "github",
      callbackURL: "/",
    }).catch((err) => {
      console.error("GitHub signup error:", err);
      setError("Failed to sign up with GitHub");
    });
  };

  const handleGoogleSignup = () => {
    console.log("Google signup button clicked");
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      setError("Google signup is not configured. Please add Google OAuth credentials.");
      return;
    }

    authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
    }).catch((err) => {
      console.error("Google signup error:", err);
      setError("Failed to sign up with Google. Make sure Google OAuth is configured.");
    });
  };

  return (
    <Layout
      title="Sign Up"
      description="Create your account for AI Native Software Development"
    >
      <div className={styles.authContainer}>
        <div className={styles.authCard}>
          <div className={styles.authHeader}>
            <h1 className={styles.authTitle}>Create Account</h1>
            <p className={styles.authSubtitle}>
              Start your AI-native development journey
            </p>
          </div>

          {error && <div className={styles.authError}>{error}</div>}

          <form onSubmit={handleEmailSignup} className={styles.authForm}>
            <div className={styles.formGroup}>
              <label htmlFor="name" className={styles.formLabel}>
                Full Name
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={styles.formInput}
                placeholder="John Doe"
                required
              />
            </div>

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
                placeholder="At least 8 characters"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="confirmPassword" className={styles.formLabel}>
                Confirm Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={styles.formInput}
                placeholder="Re-enter your password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={styles.submitButton}
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className={styles.divider}>
            <span className={styles.dividerText}>Or sign up with</span>
          </div>

          <div className={styles.socialButtons}>
            <button
              onClick={handleGithubSignup}
              className={styles.socialButton}
            >
              <i className="fab fa-github"></i>
              GitHub
            </button>
            <button
              onClick={handleGoogleSignup}
              className={styles.socialButton}
            >
              <i className="fab fa-google"></i>
              Google
            </button>
          </div>

          <div className={styles.authFooter}>
            <p>
              Already have an account?{" "}
              <Link to="/login" className={styles.authLink}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
