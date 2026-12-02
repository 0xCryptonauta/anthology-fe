import { useEffect, useId, useRef, useState } from "react";
import type { QrGifArtState } from "@src/hooks/useQrGifArt";
import {
  QR_ART_CLAMP_MAX,
  QR_ART_CLAMP_MIN,
  QR_ART_CLAMP_STEP,
  type QrArtSettings,
} from "@src/utils/qrArt";
import { useTranslation } from "@src/i18n/useTranslation";

const checkboxRow = {
  display: "flex",
  alignItems: "center",
  gap: "6px",
  fontSize: "12px",
  color: "var(--modal-text-muted)",
  cursor: "pointer",
} as const;

export const QrGifArtControls = ({
  enabled,
  settings,
  onSettingsChange,
  artState,
  disabled = false,
}: {
  enabled: boolean;
  settings: QrArtSettings;
  onSettingsChange: (partial: Partial<QrArtSettings>) => void;
  artState: QrGifArtState;
  /** Freeze the art settings while a GIF export is using the snapshot. */
  disabled?: boolean;
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const clampId = useId();
  const hintId = useId();
  const riskId = useId();

  // The sheet is shorter than the expanded controls on small viewports; bring
  // them into view without scrolling the page behind the modal.
  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    if (!panel) return;

    let scroller = panel.parentElement;
    while (scroller) {
      const { overflowY } = getComputedStyle(scroller);
      if (overflowY === "auto" || overflowY === "scroll") break;
      scroller = scroller.parentElement;
    }
    if (!scroller) return;

    const panelRect = panel.getBoundingClientRect();
    const scrollerRect = scroller.getBoundingClientRect();
    const overflow = panelRect.bottom - scrollerRect.bottom;
    if (overflow > 0) scroller.scrollTop += overflow + 8;
  }, [open]);

  const statusText =
    artState.status === "error"
      ? t("connect.gifError")
      : artState.status === "loading"
      ? t("connect.gifPreparing")
      : artState.status === "ready" && !artState.animated
      ? t("connect.gifStatic")
      : artState.status === "ready" && artState.truncated
      ? t("connect.gifTruncated", { frames: artState.frameCount })
      : null;

  const describedBy =
    settings.clamp > QR_ART_CLAMP_MIN ? `${hintId} ${riskId}` : hintId;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        width: "100%",
        color: "var(--modal-text)",
      }}
    >
      {enabled && statusText && (
        <span
          role={artState.status === "error" ? "alert" : "status"}
          style={{
            fontSize: "12px",
            color:
              artState.status === "error"
                ? "var(--modal-danger)"
                : "var(--modal-text-muted)",
          }}
        >
          {statusText}
        </span>
      )}

      {enabled && artState.status !== "error" && (
        <>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls={panelId}
            style={{
              alignSelf: "flex-start",
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              background: "none",
              border: "none",
              padding: 0,
              color: "var(--modal-accent)",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <span aria-hidden="true">{open ? "▾" : "▸"}</span>
            {t("connect.gifSettings")}
          </button>

          <div
            ref={panelRef}
            id={panelId}
            hidden={!open}
            style={{
              display: open ? "flex" : undefined,
              flexDirection: "column",
              gap: "8px",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "4px",
              }}
            >
              <label
                htmlFor={clampId}
                style={{ fontSize: "12px", color: "var(--modal-text-muted)" }}
              >
                {t("connect.gifClamp", { percent: settings.clamp })}
              </label>
              <input
                id={clampId}
                type="range"
                min={QR_ART_CLAMP_MIN}
                max={QR_ART_CLAMP_MAX}
                step={QR_ART_CLAMP_STEP}
                value={settings.clamp}
                onChange={(event) =>
                  onSettingsChange({ clamp: Number(event.target.value) })
                }
                disabled={disabled}
                aria-describedby={describedBy}
                style={{
                  width: "100%",
                  accentColor: "var(--modal-accent)",
                  cursor: disabled ? "not-allowed" : "pointer",
                }}
              />
              <span id={hintId} style={{ fontSize: "11px", color: "var(--modal-text-muted)" }}>
                {t("connect.gifClampHint")}
              </span>
              {settings.clamp > QR_ART_CLAMP_MIN && (
                <span
                  id={riskId}
                  role="status"
                  style={{
                    fontSize: "11px",
                    color: "var(--modal-warning)",
                    fontWeight: 600,
                  }}
                >
                  {t("connect.gifRisky")}
                </span>
              )}
            </div>

            <label
              style={{
                ...checkboxRow,
                cursor: disabled ? "not-allowed" : "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={settings.duotone}
                onChange={(event) =>
                  onSettingsChange({ duotone: event.target.checked })
                }
                disabled={disabled}
              />
              {t("connect.gifDuotone")}
            </label>

            <label
              style={{
                ...checkboxRow,
                cursor: disabled ? "not-allowed" : "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={settings.keepFunctionPatternsBlack}
                onChange={(event) =>
                  onSettingsChange({
                    keepFunctionPatternsBlack: event.target.checked,
                  })
                }
                disabled={disabled}
              />
              {t("connect.gifKeepPatterns")}
            </label>
          </div>
        </>
      )}
    </div>
  );
};
