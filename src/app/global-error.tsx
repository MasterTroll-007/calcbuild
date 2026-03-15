"use client";

export default function GlobalError({
  error: _error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="cs">
      <body>
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          fontFamily: "system-ui, sans-serif",
        }}>
          <div style={{ textAlign: "center" }}>
            <h1 style={{ fontSize: "48px", fontWeight: "bold", color: "#f59e0b", marginBottom: "16px" }}>
              Chyba
            </h1>
            <p style={{ color: "#666", marginBottom: "24px" }}>
              Něco se pokazilo.
            </p>
            <button
              onClick={() => reset()}
              style={{
                background: "#f59e0b",
                color: "white",
                border: "none",
                padding: "12px 24px",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "16px",
              }}
            >
              Zkusit znovu
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
