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
          <span className={styles.eyebrow}>Healthcare Clinical Workspace</span>
          <h1 className={styles.heroTitle}>
            Smarter Documentation. Faster Patient Care.
          </h1>
          <p className={styles.heroSubtitle}>
            MediX AI helps doctors, nurses, and clinic staff spend less time on
            paperwork and more time with patients—turning consultations into
            organized clinical notes and summarizing medical reports in seconds.
          </p>

          <div className={styles.heroActions}>
            <Link to="/login" className={styles.primaryCta}>
              Login to Workspace
            </Link>
            <a href="#about" className={styles.secondaryCta}>
              Learn More
            </a>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>About MediX AI</span>
            <h2>How It Helps Your Care Team</h2>
            <p>
              Built for everyday clinical routines—helping your team capture
              patient visits, organize medical documents, and stay aligned from
              intake to review.
            </p>
          </div>

          <div className={styles.gridThree}>
            <article className={styles.card}>
              <span className={styles.cardIndex}>01</span>
              <h3>Clinical Voice Scribe</h3>
              <p>
                Capture patient consultations naturally and convert spoken
                conversations into clear, structured medical notes without
                manual typing.
              </p>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIndex}>02</span>
              <h3>Report Digitization</h3>
              <p>
                Upload lab reports, prescriptions, or diagnostic scans to
                quickly pull out key findings and keep every patient record easy
                to read.
              </p>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIndex}>03</span>
              <h3>Seamless Doctor Review</h3>
              <p>
                Nurses prepare notes and reports ahead of time so doctors can
                review, verify, and finalize patient care in one place.
              </p>
            </article>
          </div>
        </section>

        {/* Care Roles Section */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>Who It&apos;s For</span>
            <h2>One Workspace for Every Role</h2>
            <p>
              Each team member gets a focused view tailored to their daily
              responsibilities.
            </p>
          </div>

          <div className={styles.gridThree}>
            <article className={styles.card}>
              <h3>For Nurses</h3>
              <p>
                Register patients, record consultation notes, upload medical
                documents, and send completed summaries directly to the assigned
                doctor.
              </p>
            </article>

            <article className={styles.card}>
              <h3>For Doctors</h3>
              <p>
                View incoming patient summaries and digitized reports in a clean
                review queue, inspect key details, and sign off with confidence.
              </p>
            </article>

            <article className={styles.card}>
              <h3>For Administrators</h3>
              <p>
                Manage hospital staff accounts, connect nurses with doctors, and
                keep clinic operations organized across departments.
              </p>
            </article>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className={styles.ctaBanner}>
          <div>
            <h2>Ready to enter your workspace?</h2>
            <p>Sign in with your clinic account to get started.</p>
          </div>
          <Link to="/login" className={styles.primaryCta}>
            Go to Login
          </Link>
        </section>
      </main>

      <footer className={styles.footer}>
        <span>MediX AI — Clinical Care &amp; Documentation Workspace</span>
      </footer>
    </div>
  );
};

export default Home;
