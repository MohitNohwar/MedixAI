import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { getAssignedScribeRecords } from "../../api/scribeApi";
import { getAssignedDigitizationRecords } from "../../api/digitizationApi";
import styles from "./Dashboard.module.css";

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scribeCount, setScribeCount] = useState(0);
  const [digitizationCount, setDigitizationCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAssignedData = async () => {
      setLoading(true);
      try {
        const [scribes, digitizations] = await Promise.all([
          getAssignedScribeRecords('sent'),
          getAssignedDigitizationRecords('sent')
        ]);
        setScribeCount(Array.isArray(scribes) ? scribes.length : 0);
        setDigitizationCount(Array.isArray(digitizations) ? digitizations.length : 0);
      } catch {
        setScribeCount(0);
        setDigitizationCount(0);
      } finally {
        setLoading(false);
      }
    };

    loadAssignedData();
  }, []);

  const totalPending = useMemo(() => scribeCount + digitizationCount, [scribeCount, digitizationCount]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="page-shell">
      <div className={styles.dashboard}>
        <header className={styles.hero}>
          <div>
            <p className={styles.eyebrow}>Doctor Workspace</p>
            <h1>Clinical Review Hub</h1>
            <p className={styles.subtitle}>Welcome, {user?.name}. Review pending records and complete chart approvals.</p>
          </div>
          <button onClick={handleLogout} className={styles.logoutButton}>
            Logout
          </button>
        </header>

        <section className={styles.statGrid}>
          <article className={styles.statCard}>
            <h3>Patient Review</h3>
            <p>Open assigned patient records and verify care continuity.</p>
            <span className="ui-chip">Clinical overview</span>
          </article>
          <article className={styles.statCard}>
            <h3>Pending Records</h3>
            <p>Review incoming scribe and digitization submissions from your nurses.</p>
            <span className="ui-chip">{loading ? "Loading..." : `${totalPending} pending`}</span>
          </article>
          <article className={styles.statCard}>
            <h3>Review Queue</h3>
            <p>Scribe: {loading ? '-' : scribeCount} | Digitization: {loading ? '-' : digitizationCount}</p>
            <span className="ui-chip">Ready now</span>
          </article>
        </section>

        <section className={styles.actionRow}>
          <Link to="/doctor/review-queue" className={styles.primaryAction}>
            Open Review Queue
          </Link>
          <Link to="/patients" className={styles.secondaryAction}>
            Browse Patients
          </Link>
        </section>
      </div>
    </div>
  );
};

export default DoctorDashboard;
