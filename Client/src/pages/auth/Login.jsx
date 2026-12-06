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
      <div className={styles.card}>
        {/* Left Medical Hero Panel */}
        <div className={styles.brandPanel}>
          <div className={styles.brandBadge}>
            <span className={styles.pulseDot} aria-hidden="true" />
            Clinical AI Platform
          </div>

          <h1 className={styles.brandTitle}>MediX AI</h1>
          <p className={styles.brandDesc}>
            AI-powered clinical workspace for nurses, doctors, and admins—
            streamlining patient intake, SOAP scribe notes, and document
            digitization.
          </p>

          <ul className={styles.featureList}>
            <li>
              <span className={styles.featureIcon} aria-hidden="true">🩺</span>
              <div>
                <strong>AI Scribe</strong>
                <span>Automated structured SOAP notes</span>
              </div>
            </li>
            <li>
              <span className={styles.featureIcon} aria-hidden="true">📄</span>
              <div>
                <strong>OCR Digitization</strong>
                <span>Instant medical record scanning</span>
              </div>
            </li>
            <li>
              <span className={styles.featureIcon} aria-hidden="true">✅</span>
              <div>
                <strong>Doctor Review</strong>
                <span>Fast clinical approval workflow</span>
              </div>
            </li>
          </ul>
        </div>

        {/* Right Login Form Panel */}
        <div className={styles.formPanel}>
          <div className={styles.formHeader}>
            <h2>Welcome back</h2>
            <p>Sign in to access your clinical workspace</p>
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
                placeholder="you@hospital.com"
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
                  {showPassword ? "Hide" : "Show"}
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
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className={styles.footerNote}>
            Need access? Contact your hospital administrator.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
