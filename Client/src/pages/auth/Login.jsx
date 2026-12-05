// Login.jsx
// Login page component will go here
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
        navigate("/");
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
      <div className={styles.content}>
        <section className={styles.brandPanel}>
          <p className={styles.kicker}>Clinical AI Workspace</p>
          <h1>MediX AI</h1>
          <p className={styles.lead}>
            Securely manage consultations, AI scribe records, and digitized
            clinical documents in one modern healthcare workspace.
          </p>
          <div className={styles.metricRow}>
            <article className={styles.metricCard}>
              <strong>24/7</strong>
              <span>Clinical workflow access</span>
            </article>
            <article className={styles.metricCard}>
              <strong>Unified</strong>
              <span>Admin, nurse, and doctor experience</span>
            </article>
          </div>
        </section>

        <section className={styles.loginCard}>
          <h2>Sign In</h2>
          <p className={styles.helperText}>
            Welcome back. Enter your credentials to continue.
          </p>

          <form onSubmit={handleSubmit} className={styles.loginForm}>
            <div className={styles.formGroup}>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@hospital.com"
                className={styles.input}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password">Password</label>
              <div className={styles.passwordWrap}>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password"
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

            {error && <p className={styles.error}>{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className={styles.loginButton}
            >
              {submitting ? "Logging in..." : "Login to Dashboard"}
            </button>
          </form>

          <p className={styles.trustNote}>
            Encrypted clinical session &bull; Role-based access control
          </p>
        </section>
      </div>
    </div>
  );
};

export default Login;
