import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import styles from "./Dashboard.module.css";

const NurseDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="page-shell">
      <div className={styles.dashboard}>
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Nurse Portal</p>
            <h1>Care Operations Dashboard</h1>
            <p className={styles.subTitle}>Welcome back, {user?.name}</p>
          </div>
          <button onClick={handleLogout} className={styles.logoutButton}>
            Logout
          </button>
        </div>

        <div className={styles.metaGrid}>
          <div className={styles.metaCard}>
            <p className={styles.metaLabel}>Role</p>
            <p className={styles.metaValue}>{user?.role}</p>
          </div>
          <div className={styles.metaCard}>
            <p className={styles.metaLabel}>Shift Focus</p>
            <p className={styles.metaValue}>Patient Intake</p>
          </div>
          <div className={styles.metaCard}>
            <p className={styles.metaLabel}>Recommended Next Step</p>
            <p className={styles.metaValue}>Open patients to start documentation</p>
          </div>
        </div>

        <div className={styles.actionsGrid}>
          <Link to="/patients" className={styles.actionCard}>
            <div>
              <h2>View Patients</h2>
              <p>Search, review, and update patient records.</p>
            </div>
            <span className={styles.actionCta}>Open</span>
          </Link>
          <Link to="/patients/add" className={styles.actionCard}>
            <div>
              <h2>Add Patient</h2>
              <p>Capture new patient details in seconds.</p>
            </div>
            <span className={styles.actionCta}>Create</span>
          </Link>
          <Link to="/patients" className={styles.actionCard}>
            <div>
              <h2>Scribe</h2>
              <p>Open a patient and start consultation scribing workflow.</p>
            </div>
            <span className={styles.actionCta}>Start</span>
          </Link>
          <Link to="/patients" className={styles.actionCard}>
            <div>
              <h2>Digitization</h2>
              <p>Upload and digitize records from any patient detail view.</p>
            </div>
            <span className={styles.actionCta}>Upload</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NurseDashboard;