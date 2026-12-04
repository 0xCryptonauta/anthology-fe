import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "@store/utils/hooks";
import { updateCurrentPath } from "@store/slices/userSlice";
import { LOCAL_USER_PATH } from "@src/utils/constants";
import { useTranslation } from "@src/i18n/useTranslation";
import "./NotFound.css";

/**
 * Router error boundary. A stale currentPath can make a view throw; offer a
 * full reload and a home reset that clears that path before navigating.
 */
export const RouteError = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const goHome = () => {
    dispatch(updateCurrentPath(LOCAL_USER_PATH));
    window.history.replaceState({ currentPath: LOCAL_USER_PATH }, "", "/");
    navigate("/");
  };

  return (
    <div className="notfound-container" role="alert">
      <h1 className="notfound-title">!</h1>
      <p className="notfound-subtitle">{t("error.title")}</p>
      <p className="notfound-message">{t("error.body")}</p>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "12px",
          marginTop: "8px",
        }}
      >
        <button
          type="button"
          className="notfound-link"
          onClick={() => window.location.reload()}
        >
          {t("error.reload")}
        </button>
        <button type="button" className="notfound-link" onClick={goHome}>
          {t("notFound.back")}
        </button>
      </div>
    </div>
  );
};
