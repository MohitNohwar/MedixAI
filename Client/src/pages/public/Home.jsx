import { Link } from "react-router-dom";
import styles from "./Home.module.css";

const Home = () => {
  return (
    <div id="home" className={styles.page}>
      {/* Top Navigation */}
      <header className={styles.navbar}>
        <div className={styles.navInner}>
          <a href="#home" className={styles.brand}>
            MediX AI
          </a>

          <nav className={styles.navLinks} aria-label="Primary navigation">
            <a href="#home" className={styles.navLink}>
              Home
            </a>
            <a href="#about" className={styles.navLink}>
              About
            </a>
            <Link to="/login" className={styles.loginButton}>
              Login
            </Link>
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        {/* Hero Section */}
        <section className={styles.hero}>
          <span className={styles.eyebrow}>Clinical AI &amp; Workflow Architecture</span>
          <h1 className={styles.heroTitle}>
            Structured clinical documentation and OCR digitization, built for medical teams.
          </h1>
          <p className={styles.heroSubtitle}>
            MediX AI is a role-based clinical support platform that converts bedside
            audio consultations into structured SOAP notes and extracts actionable
            data from scanned diagnostic reports—connecting nurses, doctors, and
            administrators in one auditable workflow.
          </p>

          <div className={styles.heroActions}>
            <Link to="/login" className={styles.primaryCta}>
              Login to Workspace
            </Link>
            <a href="#about" className={styles.secondaryCta}>
              Read Technical Overview
            </a>
          </div>
        </section>

        {/* In-Depth Technical & About Section */}
        <section id="about" className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>About &amp; Architecture</span>
            <h2>How MediX AI Works Under the Hood</h2>
            <p>
              Designed around strict role separation, asynchronous document and
              audio processing, and a deterministic review lifecycle from intake
              to doctor sign-off.
            </p>
          </div>

          <div className={styles.gridThree}>
            <article className={styles.card}>
              <span className={styles.cardIndex}>01</span>
              <h3>Scribe AI Pipeline</h3>
              <p>
                Nurses record or upload consultation audio linked to a patient
                record. The backend processes the audio stream, produces a raw
                transcript, and structures it into Subjective, Objective,
                Assessment, and Plan (SOAP) sections using Gemini with fallback
                handling.
              </p>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIndex}>02</span>
              <h3>Smart OCR Digitization</h3>
              <p>
                Uploaded prescriptions, lab panels, and diagnostic scans are
                ingested via Multer and processed with Tesseract OCR. Extracted
                text is parsed into concise clinical summaries so doctors can
                review key findings without reading raw scans line by line.
              </p>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIndex}>03</span>
              <h3>Role-Based Access &amp; Review</h3>
              <p>
                JWT authentication and route guards isolate Nurse, Doctor, and
                Admin capabilities. Nurses manage intake and drafts; records move
                from <code>draft</code> to <code>sent</code> and appear in the
                assigned doctor&apos;s Review Queue until marked{" "}
                <code>reviewed</code>.
              </p>
            </article>
          </div>
        </section>

        {/* Technical Stack & Workflow Details */}
        <section className={styles.section}>
          <div className={styles.splitSection}>
            <div className={styles.detailBlock}>
              <h3>System Stack</h3>
              <ul className={styles.specList}>
                <li>
                  <strong>Frontend</strong>
                  <span>React, React Router, Axios, CSS Modules, Vite</span>
                </li>
                <li>
                  <strong>Backend API</strong>
                  <span>Node.js, Express, REST endpoints, Multer file uploads</span>
                </li>
                <li>
                  <strong>Database &amp; Auth</strong>
                  <span>MongoDB, Mongoose schemas, JWT bearer tokens</span>
                </li>
                <li>
                  <strong>AI &amp; OCR</strong>
                  <span>Tesseract OCR engine, Gemini clinical summarization</span>
                </li>
              </ul>
            </div>

            <div className={styles.detailBlock}>
              <h3>Role Capabilities</h3>
              <ul className={styles.specList}>
                <li>
                  <strong>Admin</strong>
                  <span>Provision doctor/nurse accounts, assign nurse-doctor pairs</span>
                </li>
                <li>
                  <strong>Nurse</strong>
                  <span>Register patients, run Scribe &amp; Digitization, submit for review</span>
                </li>
                <li>
                  <strong>Doctor</strong>
                  <span>Monitor pending counts, inspect SOAP &amp; OCR outputs, approve records</span>
                </li>
                <li>
                  <strong>Security</strong>
                  <span>Protected client routes, role middleware, scoped API access</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className={styles.ctaBanner}>
          <div>
            <h2>Ready to access your clinical workspace?</h2>
            <p>Sign in with your Admin, Doctor, or Nurse credentials.</p>
          </div>
          <Link to="/login" className={styles.primaryCta}>
            Go to Login
          </Link>
        </section>
      </main>

      <footer className={styles.footer}>
        <span>MediX AI — Clinical Workflow &amp; Documentation Platform</span>
      </footer>
    </div>
  );
};

export default Home;
