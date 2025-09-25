const NotSupported = ({ device }) => (
  <div
    style={{
      padding: "40px",
      textAlign: "center",
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      backgroundColor: "#f8d7da",
      color: "#721c24",
      fontFamily: "Arial, sans-serif",
    }}
  >
    <h2>🚫 Currently, the games are supported only on{" "}
      <b>{device === "mobile" ? "Desktop" : "Mobile"}</b>.
    </h2>
    <p>
      Please try again on your{" "}
      {device === "mobile" ? "PC or laptop" : "phone or tablet"}.
    </p>
  </div>
);

export default NotSupported;
