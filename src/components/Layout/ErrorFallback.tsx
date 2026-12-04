import { useTranslation } from "@src/i18n/useTranslation";

export const ErrorFallback = () => {
  const { t } = useTranslation();

  return (
    <main
      id="main-content"
      role="alert"
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "14px",
        padding: "24px",
        boxSizing: "border-box",
        textAlign: "center",
        backgroundColor: "#0f172a",
        color: "#f8fafc",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      <h1 style={{ margin: 0, fontSize: "24px" }}>{t("error.title")}</h1>
      <p style={{ margin: 0, maxWidth: "440px", lineHeight: 1.5 }}>
        {t("error.body")}
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        style={{
          minHeight: "40px",
          padding: "8px 16px",
          borderRadius: "8px",
          border: "none",
          backgroundColor: "#22d3ee",
          color: "#0f172a",
          fontSize: "14px",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        {t("error.reload")}
      </button>
    </main>
  );
};
