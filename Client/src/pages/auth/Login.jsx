import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import styles from "./Login.module.css";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleFillDemo = () => {
    setError("");
    setFormData({
      email: "nurse@medix.com",
      password: "123456",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await login(formData.email, formData.password);
      const role = response.data.user.role;

      if (role === "admin") {
        navigate("/admin/dashboard");
      } else if (role === "doctor") {
        navigate("/doctor/dashboard");
      } else if (role === "nurse") {
        navigate("/nurse/dashboard");
      } else {
        navigate("/unauthorized");
      }
    } catch (error) {
      setError(
        error?.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.splitLayout}>
        {/* Left Panel: Brand & Feature Showcase (lg+ only) */}
        <section className={styles.showcasePanel} aria-label="Medix AI features">
          <div className={styles.tealGlow} aria-hidden="true" />
          <div className={styles.showcaseContent}>
            <span className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              AI-Powered Clinical Workspace
            </span>

            <h1 className={styles.headline}>
              Smarter Documentation. Faster Patient Care.
            </h1>

            <p className={styles.subDescription}>
              Medix streamlines nursing and clinical workflows—turning bedside
              consultations into structured notes with Scribe and extracting
              instant insights from medical reports with Digitizer.
            </p>

            <div className={styles.glassCard}>
              <ul className={styles.featureList}>
                <li className={styles.featureItem}>
                  <span className={styles.featureIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                      <line x1="12" y1="19" x2="12" y2="22" />
                    </svg>
                  </span>
                  <div>
                    <strong>Scribe AI:</strong>{" "}
                    <span>
                      Real-time voice-to-text clinical transcription and
                      structured summaries.
                    </span>
                  </div>
                </li>

                <li className={styles.featureItem}>
                  <span className={styles.featureIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                  </span>
                  <div>
                    <strong>Smart Digitizer:</strong>{" "}
                    <span>
                      Instant OCR extraction and key-value parsing for lab and
                      diagnostic reports.
                    </span>
                  </div>
                </li>

                <li className={styles.featureItem}>
                  <span className={styles.featureIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                    </svg>
                  </span>
                  <div>
                    <strong>Shift-Ready Dark UI:</strong>{" "}
                    <span>
                      Low-glare interface engineered for high-focus clinical
                      environments.
                    </span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Right Panel: Login Form */}
        <section className={styles.formPanel}>
          <div className={styles.formContainer}>
            <div className={styles.formHeader}>
              <h2>Sign in to Medix</h2>
              <p>Enter your clinical credentials to access your dashboard.</p>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@medix.com"
                  autoComplete="email"
                  autoFocus
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="password">Password</label>
                <div className={styles.passwordWrap}>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    className={styles.input}
                    required
                  />
                  <button
                    type="button"
                    className={styles.togglePassword}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p className={styles.error} role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={styles.submitButton}
              >
                {submitting ? "Signing in..." : "Access Workspace"}
              </button>

              <button
                type="button"
                onClick={handleFillDemo}
                className={styles.demoButton}
              >
                Fill Demo Credentials
              </button>
            </form>

            <p className={styles.footerNote}>
              Protected clinical session • Encrypted data handling
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Login;
