import { Link } from "react-router-dom";

const Unauthorized = () => {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
        background: "var(--bg-0)",
        color: "var(--text-1)",
      }}
    >
      <div
        style={{
          maxWidth: "460px",
          width: "100%",
          padding: "2rem",
          borderRadius: "14px",
          background: "var(--surface-soft)",
          border: "1px solid var(--line)",
          textAlign: "center",
        }}
      >
        <span
          style={{
            display: "inline-block",
            fontSize: "0.75rem",
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "var(--text-2)",
            marginBottom: "0.75rem",
          }}
        >
          Error 403
        </span>
        <h1 style={{ fontSize: "1.65rem", marginBottom: "0.6rem" }}>
          Unauthorized
        </h1>
        <p style={{ fontSize: "0.95rem", lineHeight: 1.6, marginBottom: "1.5rem" }}>
          You do not have permission to access this page.
        </p>
        <Link
          to="/login"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0.65rem 1.25rem",
            borderRadius: "8px",
            background: "var(--brand)",
            color: "var(--button-text)",
            fontSize: "0.9rem",
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          Go to Login
        </Link>
      </div>
    </div>
  );
};

export default Unauthorized;
