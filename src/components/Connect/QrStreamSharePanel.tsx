import { useEffect, useMemo, useRef, useState } from "react";
import { useQrStreamWriter } from "@orozcoh/qr-stream/react";
import {
  quantizeFps,
  renderQrStream,
  type RenderController,
} from "@orozcoh/qr-stream/browser";
import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import {
  ensureDeviceId,
  setQrArtSettings,
  setQrGifEnabled,
  setQrStreamPassphrase,
} from "@src/store/slices/connectSlice";
import { useGifArtSupport, useQrGifArt } from "@src/hooks/useQrGifArt";
import {
  resolveQrArtSettings,
  toArtRasterOptions,
} from "@src/utils/qrArt";
import { QrGifArtControls } from "./QrGifArtControls";
import { QrStreamPasswordControl } from "./QrStreamPasswordControl";
import { buildShareEnvelope } from "@src/utils/shareEnvelope";
import type { LoadedJson } from "@src/utils/validateJsonContentType";
import { buildFrameText, buildMemoryGifFilename } from "@src/utils/qrStreamShare";
import { serializeGifArt } from "@src/utils/qrGifArtSerialization";
import type {
  QrGifExportJob,
  QrGifWorkerResponse,
} from "@src/utils/qrGifExportJob";
import {
  classifyQrGifExportError,
  type QrGifExportErrorKind,
} from "@src/utils/qrGifExportError";
import { useTranslation } from "@src/i18n/useTranslation";
import { NametagForm } from "@src/components/Layout/NametagForm";

interface QrStreamSharePanelProps {
  payload: LoadedJson;
  filename: string;
  title: string;
  onBack?: () => void;
}

// 10 fps is the mobile-safe default; the slider can raise it live.
const DEFAULT_STREAM_FPS = 10;
// Keep the 0.2 transfer budget while piloting 1.0. The wire cap is still 1 MiB
// compressed, and this panel has no separate compressed-size estimate.
const SHARE_INPUT_LIMIT = 1024 * 1024;

const GIF_ERROR_KEYS = {
  "too-large": "connect.gifErrorTooLarge",
  art: "connect.gifErrorArt",
  unsupported: "connect.gifErrorUnsupported",
  generic: "connect.gifExportError",
} as const;

export const QrStreamSharePanel = ({
  payload,
  filename,
  title,
  onBack,
}: QrStreamSharePanelProps) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { deviceId, nametag } = useAppSelector((state) => state.connect);
  const qrGif = useAppSelector((state) => state.connect.qrGif ?? null);
  const qrGifEnabled = useAppSelector(
    (state) => state.connect.qrGifEnabled !== false
  );
  const rawArtSettings = useAppSelector((state) => state.connect.qrArtSettings);
  const passphrase = useAppSelector(
    (state) => state.connect.qrStreamPassphrase ?? ""
  );
  const artSettings = useMemo(
    () => resolveQrArtSettings(rawArtSettings),
    [rawArtSettings]
  );

  const [view, setView] = useState<"share" | "nametag">("share");
  const [fps, setFps] = useState(DEFAULT_STREAM_FPS);
  const [sharedAt] = useState(() => Date.now());
  const [gifExporting, setGifExporting] = useState(false);
  const [gifProgress, setGifProgress] = useState(0);
  const [gifExportError, setGifExportError] =
    useState<QrGifExportErrorKind | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const liveControllerRef = useRef<RenderController | null>(null);
  const gifWorkerRef = useRef<Worker | null>(null);
  const fpsRef = useRef(fps);

  useEffect(() => {
    if (!deviceId) dispatch(ensureDeviceId());
  }, [deviceId, dispatch]);

  // Legacy nametags (up to 32 chars) still share; only the editor caps at 13.
  const hasNametag = nametag.trim().length > 0;

  const sharedBy = useMemo(
    () =>
      deviceId && hasNametag
        ? { deviceId, nametag: nametag.trim() }
        : null,
    [deviceId, hasNametag, nametag]
  );

  const frameText = useMemo(
    () => (sharedBy ? buildFrameText(sharedBy.nametag, sharedAt) : undefined),
    [sharedBy, sharedAt]
  );

  const bytes = useMemo(
    () =>
      sharedBy
        ? new TextEncoder().encode(
            JSON.stringify(buildShareEnvelope(payload, sharedBy, sharedAt))
          )
        : null,
    [payload, sharedBy, sharedAt]
  );

  const tooLarge = bytes !== null && bytes.length > SHARE_INPUT_LIMIT;
  const sizeKb = bytes ? Math.ceil(bytes.length / 1024) : 0;

  const { writer, error: writerError, pending } = useQrStreamWriter({
    data: tooLarge ? null : bytes,
    filename,
    preset: "balanced",
    frameText,
    passphrase: passphrase || undefined,
    limits: { maxInputBytes: SHARE_INPUT_LIMIT },
  });

  const gifSupport = useGifArtSupport(qrGif !== null);
  const showGifControls =
    qrGif !== null && !!gifSupport && gifSupport !== "none";
  const gifArtState = useQrGifArt({
    enabled: qrGif !== null && qrGifEnabled && gifSupport !== "none",
    gif: qrGif,
    writer,
    support: gifSupport,
  });
  const artOptions = useMemo(
    () => toArtRasterOptions(artSettings),
    [artSettings]
  );
  const artOptionsRef = useRef(artOptions);

  const overBudget =
    tooLarge ||
    writerError?.code === "WIRE_TOO_LARGE" ||
    writerError?.code === "INPUT_TOO_LARGE";

  useEffect(() => {
    fpsRef.current = fps;
    liveControllerRef.current?.setFps(fps);
  }, [fps]);

  useEffect(() => {
    artOptionsRef.current = artOptions;
    liveControllerRef.current?.setArtOptions(artOptions);
  }, [artOptions]);

  useEffect(() => {
    if (view !== "share" || !writer || !canvasRef.current) return;

    const controller = renderQrStream({
      writer,
      canvas: canvasRef.current,
      fps: fpsRef.current,
      ...(gifArtState.art
        ? { art: gifArtState.art, artOptions: artOptionsRef.current }
        : {}),
    });
    liveControllerRef.current = controller;
    controller.play();

    return () => {
      controller.stop();
      liveControllerRef.current = null;
    };
  }, [view, writer, gifArtState.art]);

  useEffect(
    () => () => {
      gifWorkerRef.current?.terminate();
    },
    []
  );

  const effectiveFps = quantizeFps(fps);
  const artRequested = qrGif !== null && qrGifEnabled;
  const artPending =
    artRequested &&
    gifSupport !== "none" &&
    gifArtState.status !== "ready" &&
    gifArtState.status !== "error";
  const canExportGif =
    !!writer &&
    !!sharedBy &&
    !pending &&
    !overBudget &&
    !writerError &&
    !artPending &&
    !gifExporting;

  const handleCancelGif = () => {
    gifWorkerRef.current?.terminate();
    gifWorkerRef.current = null;
    setGifExporting(false);
    setGifProgress(0);
    setGifExportError(null);
  };

  const handleDownloadMemoryGif = () => {
    if (!writer || !sharedBy || !bytes || !frameText || !canExportGif) return;

    gifWorkerRef.current?.terminate();
    setGifExporting(true);
    setGifProgress(0);
    setGifExportError(null);

    let worker: Worker;
    try {
      worker = new Worker(
        new URL("../../workers/qrGifExport.worker.ts", import.meta.url),
        { type: "module" }
      );
    } catch (error) {
      console.error("qr-stream gif worker:", error);
      setGifExportError("generic");
      setGifExporting(false);
      return;
    }

    gifWorkerRef.current = worker;

    const finish = () => {
      worker.terminate();
      if (gifWorkerRef.current === worker) gifWorkerRef.current = null;
      setGifExporting(false);
    };

    worker.onmessage = (event: MessageEvent<QrGifWorkerResponse>) => {
      // Ignore anything already queued when the export was cancelled, finished,
      // or replaced by a newer worker.
      if (gifWorkerRef.current !== worker) return;

      const message = event.data;

      if (message.type === "progress") {
        const { frame, total } = message.progress;
        if (!total) return;
        const percent = Math.min(99, Math.floor((frame / total) * 100));
        setGifProgress((current) => Math.max(current, percent));
        return;
      }

      if (message.type === "done") {
        const blob = new Blob([new Uint8Array(message.bytes)], {
          type: "image/gif",
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = buildMemoryGifFilename(payload, sharedAt);
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        finish();
        return;
      }

      if (message.type === "error") {
        console.error("qr-stream gif export:", message.message);
        setGifExportError(
          classifyQrGifExportError({
            code: message.code,
            message: message.message,
            details: message.details,
          })
        );
        finish();
        return;
      }

      if (message.type === "cancelled") finish();
    };

    worker.onerror = (event) => {
      event.preventDefault();
      if (gifWorkerRef.current !== worker) return;
      console.error("qr-stream gif worker:", event.message);
      setGifExportError("generic");
      finish();
    };

    worker.onmessageerror = () => {
      if (gifWorkerRef.current !== worker) return;
      console.error("qr-stream gif worker: message could not be deserialized");
      setGifExportError("generic");
      finish();
    };

    try {
      const art =
        qrGifEnabled && gifArtState.art
          ? serializeGifArt(gifArtState.art)
          : undefined;
      const job: QrGifExportJob = {
        data: bytes,
        filename,
        preset: "balanced",
        passphrase: passphrase || undefined,
        frameText,
        fps: effectiveFps,
        scale: 4,
        limits: { maxInputBytes: SHARE_INPUT_LIMIT },
        ...(art ? { art, artOptions } : {}),
      };

      worker.postMessage({ type: "start", job });
    } catch (error) {
      console.error("qr-stream gif worker:", error);
      setGifExportError("generic");
      finish();
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "8px",
        width: "100%",
        maxWidth: "300px",
        color: "var(--modal-text)",
        boxSizing: "border-box",
      }}
    >
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          style={{
            alignSelf: "flex-start",
            background: "none",
            border: "none",
            color: "var(--modal-accent)",
            cursor: "pointer",
            padding: 0,
          }}
        >
          {t("common.back")}
        </button>
      )}

      <h3 style={{ margin: 0, textAlign: "center" }}>{title}</h3>

      {view === "nametag" ? (
        <NametagForm
          onSaved={() => setView("share")}
          onCancel={() => setView("share")}
        />
      ) : (
        <>
          <div
            style={{
              textAlign: "center",
              lineHeight: 1.15,
              maxWidth: "100%",
            }}
          >
            <div
              style={{
                fontSize: "13px",
                fontWeight: 700,
                color: "var(--modal-text)",
              }}
            >
              {t("connect.sharingAs")}
            </div>
            <div
              translate="no"
              style={{
                fontSize: "20px",
                fontWeight: 800,
                color: hasNametag ? "var(--modal-success)" : "var(--modal-danger)",
                overflowWrap: "anywhere",
              }}
            >
              {hasNametag ? nametag : t("settings.notSet")}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setView("nametag")}
            disabled={gifExporting}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              cursor: gifExporting ? "not-allowed" : "pointer",
              opacity: gifExporting ? 0.6 : 1,
              fontSize: "13px",
              color: gifExporting
                ? "var(--modal-text-muted)"
                : hasNametag
                ? "var(--modal-text-muted)"
                : "var(--modal-danger)",
              textDecoration: "underline",
            }}
          >
            {hasNametag
              ? t("connect.changeNametag")
              : t("connect.setNametag")}
          </button>

          <div
            style={{
              width: 260,
              height: 260,
              maxWidth: "100%",
              borderRadius: "10px",
              backgroundColor: "#fff",
              border: "1px solid var(--modal-border)",
              display: "grid",
              placeItems: "center",
              overflow: "hidden",
              boxSizing: "border-box",
            }}
          >
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={t("connect.qrAria")}
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                imageRendering: "pixelated",
              }}
            />
          </div>

          {pending || overBudget || writerError ? (
            <span
              role={overBudget || writerError ? "alert" : "status"}
              aria-live="polite"
              style={{ fontSize: "12px", color: "var(--modal-text-muted)" }}
            >
              {pending
                ? t("connect.preparing")
                : overBudget
                ? t("connect.tooLarge", { size: sizeKb })
                : t("connect.unsupported")}
            </span>
          ) : (
            <QrStreamPasswordControl
              passphrase={passphrase}
              onPassphraseChange={(value) =>
                dispatch(setQrStreamPassphrase(value))
              }
              disabled={gifExporting}
              leading={
                showGifControls ? (
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "13px",
                      color: "var(--modal-text-muted)",
                      cursor: gifExporting ? "not-allowed" : "pointer",
                      opacity: gifExporting ? 0.6 : 1,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={qrGifEnabled}
                      onChange={(event) =>
                        dispatch(setQrGifEnabled(event.target.checked))
                      }
                      disabled={gifExporting}
                      style={{
                        width: "18px",
                        height: "18px",
                        accentColor: "var(--modal-accent)",
                        cursor: gifExporting ? "not-allowed" : "pointer",
                      }}
                    />
                    {t("connect.enableGif")}
                  </label>
                ) : undefined
              }
            />
          )}

          <label
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "2px",
              width: "100%",
              fontSize: "12px",
              color: "var(--modal-text-muted)",
            }}
          >
            <span>
              {t("connect.streamSpeed")} · {effectiveFps} fps
            </span>
            <input
              type="range"
              min={5}
              max={30}
              step={1}
              value={fps}
              onChange={(event) => setFps(Number(event.target.value))}
              disabled={
                !writer || !!writerError || overBudget || gifExporting
              }
              aria-label={t("connect.streamSpeed")}
              style={{
                width: "100%",
                accentColor: "var(--modal-accent)",
                cursor:
                  !writer || writerError || overBudget || gifExporting
                    ? "not-allowed"
                    : "pointer",
              }}
            />
          </label>

          {showGifControls && qrGifEnabled && (
            <QrGifArtControls
              enabled={qrGifEnabled}
              settings={artSettings}
              onSettingsChange={(partial) =>
                dispatch(setQrArtSettings(partial))
              }
              artState={gifArtState}
              disabled={gifExporting}
            />
          )}

          {!overBudget && !writerError && (
            <>
              <button
                type="button"
                onClick={handleDownloadMemoryGif}
                disabled={!canExportGif}
                aria-busy={gifExporting}
                style={{
                  background: "none",
                  border: "none",
                  color: canExportGif ? "var(--modal-accent)" : "var(--modal-text-muted)",
                  cursor: canExportGif ? "pointer" : "not-allowed",
                  fontSize: "12px",
                  textDecoration: "underline",
                  padding: 0,
                }}
              >
                {t("connect.downloadMemoryGif")}
              </button>

              {gifExporting && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <span
                    role="status"
                    aria-live="polite"
                    style={{ fontSize: "11px", color: "var(--modal-text-muted)" }}
                  >
                    {t("connect.gifExporting", { percent: gifProgress })}
                  </span>
                  <button
                    type="button"
                    onClick={handleCancelGif}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      minHeight: "32px",
                      color: "var(--modal-accent)",
                      cursor: "pointer",
                      fontSize: "11px",
                      textDecoration: "underline",
                    }}
                  >
                    {t("connect.cancelGif")}
                  </button>
                  <span
                    style={{
                      fontSize: "11px",
                      color: "var(--modal-text-muted)",
                      textAlign: "center",
                    }}
                  >
                    {t("connect.gifSettingsLocked")}
                  </span>
                </div>
              )}

              {gifExportError && (
                <span
                  role="alert"
                  style={{ fontSize: "11px", color: "var(--modal-danger)" }}
                >
                  {t(GIF_ERROR_KEYS[gifExportError])}
                </span>
              )}
            </>
          )}

          <p
            style={{
              margin: 0,
              fontSize: "11px",
              color: "var(--modal-text-muted)",
              textAlign: "center",
            }}
          >
            {t("connect.streamHint")}
          </p>
        </>
      )}
    </div>
  );
};
