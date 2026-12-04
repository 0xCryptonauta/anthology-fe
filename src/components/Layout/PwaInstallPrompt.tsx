import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import {
  dismissPwaInstallPrompt,
  recordPwaInstallLaunch,
} from "@src/store/slices/dappSlice";
import { usePwaInstallState } from "@src/hooks/usePwaInstallState";
import {
  PWA_INSTALL_PROMPT_DELAY_MS,
  promptInstall,
  shouldShowInstallPrompt,
} from "@src/utils/pwaInstallPrompt";
import { useTranslation } from "@src/i18n/useTranslation";
import { Modal } from "./Modal";

// Count one launch per page load, not per render or StrictMode double-effect.
let launchRecorded = false;

/**
 * Automatic install nudge: appears on the home route only, waits 15 seconds so
 * it never interrupts a share/QR handoff, waits for the third app launch, and
 * respects a persisted weekly cooldown after a dismissal.
 */
export const PwaInstallPrompt = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { pathname } = useLocation();
  const { canInstall, installed } = usePwaInstallState();
  const dismissedAt = useAppSelector(
    (state) => state.dapp.pwaInstallPromptDismissedAt ?? null
  );
  const launchCount = useAppSelector(
    (state) => state.dapp.pwaInstallPromptLaunchCount ?? 0
  );
  const [open, setOpen] = useState(false);

  const onHome = pathname === "/";

  useEffect(() => {
    if (launchRecorded) return;
    launchRecorded = true;
    dispatch(recordPwaInstallLaunch());
  }, [dispatch]);

  useEffect(() => {
    if (open) return;

    const eligible = () =>
      shouldShowInstallPrompt({
        onHome,
        installed,
        canInstall,
        dismissedAt,
        now: Date.now(),
        launchCount,
      });

    if (!eligible()) return;

    const timer = window.setTimeout(() => {
      // Never stack sheets: another modal may have opened while we waited.
      if (document.querySelector(".offcanvas.show")) return;
      // Re-check at fire time: the user may have installed or navigated away.
      if (eligible()) setOpen(true);
    }, PWA_INSTALL_PROMPT_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [open, onHome, installed, canInstall, dismissedAt, launchCount]);

  const handleDismiss = () => {
    dispatch(dismissPwaInstallPrompt());
    setOpen(false);
  };

  const handleInstall = async () => {
    const outcome = await promptInstall();
    if (outcome !== "unavailable") dispatch(dismissPwaInstallPrompt());
    setOpen(false);
  };

  return (
    <Modal
      show={open}
      onHide={handleDismiss}
      dialogLabel={t("install.promptTitle")}
      maxWidth="320px"
      contentPadding="18px"
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 700 }}>
          {t("install.promptTitle")}
        </h2>
        <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.5 }}>
          {t("install.promptBody")}
        </p>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginTop: "4px",
          }}
        >
          <button
            type="button"
            onClick={handleInstall}
            style={{
              flex: 1,
              minHeight: "40px",
              padding: "8px 14px",
              borderRadius: "8px",
              border: "1px solid #166534",
              backgroundColor: "#166534",
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {t("install.button")}
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            style={{
              flex: 1,
              minHeight: "40px",
              padding: "8px 14px",
              borderRadius: "8px",
              border: "1px solid var(--modal-control-border)",
              backgroundColor: "var(--modal-control)",
              color: "var(--modal-text)",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {t("install.notNow")}
          </button>
        </div>
        <p style={{ margin: 0, fontSize: "12px", color: "var(--modal-text-muted)" }}>
          {t("install.promptHint")}
        </p>
      </div>
    </Modal>
  );
};
