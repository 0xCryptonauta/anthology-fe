import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "@store/utils/hooks";
import { updateCurrentPath } from "@store/slices/userSlice";
import { LOCAL_USER_PATH } from "@src/utils/constants";
import { useTranslation } from "@src/i18n/useTranslation";

/** Friendly dead-end for a deleted local copy or an unknown contract. */
export const MissingAnthology = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const goHome = () => {
    dispatch(updateCurrentPath(LOCAL_USER_PATH));
    window.history.replaceState({ currentPath: LOCAL_USER_PATH }, "", "/");
    navigate("/");
  };

  return (
    <div
      role="alert"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "10px",
        padding: "40px 20px",
        color: "white",
        textAlign: "center",
      }}
    >
      <h1 style={{ margin: 0 }}>{t("notFound.subtitle")}</h1>
      <p style={{ margin: 0, maxWidth: "420px", lineHeight: 1.5 }}>
        {t("notFound.message")}
      </p>
      <button
        type="button"
        onClick={goHome}
        style={{
          minHeight: "40px",
          padding: "8px 16px",
          borderRadius: "8px",
          border: "1px solid #334155",
          backgroundColor: "#161b22",
          color: "white",
          fontSize: "14px",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        {t("notFound.back")}
      </button>
    </div>
  );
};
