function Error({ statusCode }: { statusCode?: number }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: "48px", fontWeight: "bold", color: "#f59e0b" }}>
          {statusCode || "Chyba"}
        </h1>
        <p style={{ color: "#666", marginTop: "16px" }}>
          {statusCode === 404
            ? "Stránka nenalezena"
            : "Došlo k chybě na serveru"}
        </p>
      </div>
    </div>
  );
}

Error.getInitialProps = ({
  res,
  err,
}: {
  res?: { statusCode: number };
  err?: { statusCode: number };
}) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};

export default Error;
