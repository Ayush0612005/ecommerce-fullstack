import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

export default function RegisterPage() {

  const navigate = useNavigate();

  const { register } = useAuth();

  // ===================================================
  // FORM STATE
  // ===================================================

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [phoneNumber, setPhoneNumber] =
    useState("");

  const [password, setPassword] =
    useState("");

  // ===================================================
  // UI STATE
  // ===================================================

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  // ===================================================
  // SUBMIT
  // ===================================================

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {

    event.preventDefault();

    setError("");

    // -------------------------------------------------
    // Required fields
    // -------------------------------------------------

    if (
      !name.trim() ||
      !email.trim() ||
      !phoneNumber.trim() ||
      !password.trim()
    ) {
      setError(
        "Please fill in all fields."
      );

      return;
    }

    // -------------------------------------------------
    // Indian phone validation
    // -------------------------------------------------

    const cleanedPhone =
      phoneNumber.replace(/\D/g, "");

    if (
      !/^[6-9]\d{9}$/.test(
        cleanedPhone
      )
    ) {
      setError(
        "Enter a valid 10-digit Indian phone number."
      );

      return;
    }

    try {

      setLoading(true);

      const response =
        await register(
          name.trim(),
          email.trim(),
          password,
          cleanedPhone
        );

      // ------------------------------------------------
      // Registration creates CUSTOMER
      // according to backend.
      // ------------------------------------------------

      if (
        response.role === "ADMIN"
      ) {
        navigate("/admin");
      } else {
        navigate("/");
      }

    } catch (error: any) {

      console.error(
        "Registration failed:",
        error
      );

      const message =
        error?.response?.data?.message ||
        error?.response?.data?.errors ||
        "Unable to create your account. Please try again.";

      setError(message);

    } finally {

      setLoading(false);
    }
  };

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <main className="auth-page">

      <div className="auth-container">

        <div className="auth-card">

          {/* ===========================================
              HEADER
          =========================================== */}

          <div className="auth-header">

            <Link
              to="/"
              className="auth-logo"
            >
              ECOMMERCE
            </Link>

            <p className="auth-eyebrow">
              GET STARTED
            </p>

            <h1>
              Create your
              <br />
              account.
            </h1>

            <p className="auth-description">
              Join us and discover a simpler way to
              shop for the things you love.
            </p>

          </div>

          {/* ===========================================
              FORM
          =========================================== */}

          <form
            className="auth-form"
            onSubmit={handleSubmit}
          >

            {/* Error */}

            {error && (
              <div
                className="auth-error"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* =========================================
                NAME
            ========================================= */}

            <div className="form-group">

              <label htmlFor="name">
                Full name
              </label>

              <input
                id="name"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(event) =>
                  setName(
                    event.target.value
                  )
                }
                autoComplete="name"
                disabled={loading}
              />

            </div>

            {/* =========================================
                EMAIL
            ========================================= */}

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
                  setEmail(
                    event.target.value
                  )
                }
                autoComplete="email"
                disabled={loading}
              />

            </div>

            {/* =========================================
                PHONE
            ========================================= */}

            <div className="form-group">

              <label htmlFor="phoneNumber">
                Phone number
              </label>

              <input
                id="phoneNumber"
                type="tel"
                inputMode="numeric"
                placeholder="10-digit mobile number"
                value={phoneNumber}
                onChange={(event) => {

                  const value =
                    event.target.value
                      .replace(/\D/g, "")
                      .slice(0, 10);

                  setPhoneNumber(value);
                }}
                autoComplete="tel"
                maxLength={10}
                disabled={loading}
              />

            </div>

            {/* =========================================
                PASSWORD
            ========================================= */}

            <div className="form-group">

              <label htmlFor="password">
                Password
              </label>

              <input
                id="password"
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(event) =>
                  setPassword(
                    event.target.value
                  )
                }
                autoComplete="new-password"
                disabled={loading}
              />

            </div>

            {/* =========================================
                SUBMIT
            ========================================= */}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? "Creating account..."
                : "Create account"}
            </button>

          </form>

          {/* ===========================================
              LOGIN LINK
          =========================================== */}

          <div className="auth-footer">

            <span>
              Already have an account?
            </span>

            <Link to="/login">
              Sign in
            </Link>

          </div>

        </div>

        {/* =============================================
            SECURITY NOTE
        ============================================= */}

        <p className="auth-security-note">
          Secure shopping experience · Your information is protected
        </p>

      </div>

    </main>
  );
}