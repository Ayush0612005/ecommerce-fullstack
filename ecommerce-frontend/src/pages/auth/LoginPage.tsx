import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await login(
        email.trim(),
        password
      );

      if (response.role === "ADMIN") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        "Unable to sign in. Please check your credentials.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-container">

        <div className="auth-card">

          {/* Header */}
          <div className="auth-header">

            <Link
              to="/"
              className="auth-logo"
            >
              ECOMMERCE
            </Link>

            <p className="auth-eyebrow">
              WELCOME BACK
            </p>

            <h1>
              Sign in to your
              <br />
              account.
            </h1>

            <p className="auth-description">
              Sign in to continue shopping and manage
              your orders.
            </p>

          </div>

          {/* Form */}
          <form
            className="auth-form"
            onSubmit={handleSubmit}
          >

            {error && (
              <div
                className="auth-error"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* Email */}
            <div className="form-group">

              <label htmlFor="email">
                Email address
              </label>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                autoComplete="email"
                disabled={loading}
              />

            </div>

            {/* Password */}
            <div className="form-group">

              <div className="form-label-row">
                <label htmlFor="password">
                  Password
                </label>
              </div>

              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                autoComplete="current-password"
                disabled={loading}
              />

            </div>

            {/* Submit */}
            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? "Signing in..."
                : "Sign in"}
            </button>

          </form>

          {/* Footer */}
          <div className="auth-footer">

            <span>
              Don't have an account?
            </span>

            <Link to="/register">
              Create one
            </Link>

          </div>

        </div>

        {/* Small bottom note */}
        <p className="auth-security-note">
          Secure shopping experience · Your information is protected
        </p>

      </div>
    </main>
  );
}