import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { useCameraReader, useQrStreamReader } from "@orozcoh/qr-stream/react";
import { createZXingDecoder } from "@orozcoh/qr-stream/browser/zxing";
import zxingWasmUrl from "zxing-wasm/reader/zxing_reader.wasm?url";
import { Modal } from "../Layout/Modal";
import { PreviewCategoryTree } from "./PreviewCategoryTree";
import { useToast } from "../Layout/Toast";
import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import { markAnthologiesReceived } from "@src/store/slices/localAnthologySlice";
import {
  applySnapshotImport,
  planSnapshotImport,
  type SnapshotEntry,
  type SnapshotImportContext,
  type SnapshotPlan,
  type SnapshotRelation,
} from "@src/utils/applyLoadedJson";
import {
  decodeSharePayload,
  type SharePayloadKind,
} from "@src/utils/shareEnvelope";
import { parseContractTitle } from "@src/utils/parseContractsCategories";
import { formatScanDate } from "@src/utils/qrStreamShare";
import type { SharedBy } from "@src/types/connect";
import type { LoadedJson } from "@src/utils/validateJsonContentType";
import {
  buildPreviewItems,
  type PreviewAnthology,
} from "@src/utils/previewItems";
import { useTranslation } from "@src/i18n/useTranslation";
import {
  computeCollectedFraction,
  computeCollectedPercent,
  computeDisplayedProgress,
} from "@src/utils/qrStreamProgress";
import { QrLoadingOverlay } from "./QrLoadingOverlay";
import { QrStreamReceiverPassphrase } from "./QrStreamReceiverPassphrase";
import { setQrLoadingAnimationEnabled } from "@src/store/slices/connectSlice";
import { SHARE_INPUT_LIMIT } from "@src/utils/qrStreamLimits";
import {
  qrLoadingAnimationLabelKey,
  resolveQrLoadingAnimation,
} from "@src/utils/qrLoadingAnimations";

const zxingDecoder = () => createZXingDecoder({ wasmUrl: zxingWasmUrl });

const DECODE_ERROR_KEYS = {
  "invalid-json": "connect.decode.invalid-json",
  "invalid-payload": "connect.decode.invalid-payload",
  "missing-sender": "connect.decode.missing-sender",
  "invalid-sender": "connect.decode.invalid-sender",
} as const;

type Phase = "scanning" | "preview" | "confirm" | "error";

const buttonRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "10px",
  flexWrap: "wrap",
};

const EMPTY_SNAPSHOT_PLAN: SnapshotPlan = {
  entries: [],
  newAddresses: [],
  ownAddresses: [],
  updates: [],
  unchanged: [],
};

const primaryButtonStyle: CSSProperties = {
  padding: "10px 16px",
  borderRadius: "8px",
  border: "none",
  backgroundColor: "var(--modal-accent)",
  color: "var(--modal-accent-ink)",
  fontWeight: 600,
  cursor: "pointer",
};

const secondaryButtonStyle: CSSProperties = {
  padding: "8px 14px",
  borderRadius: "8px",
  border: "1px solid var(--modal-control-border)",
  backgroundColor: "var(--modal-control)",
  color: "var(--modal-text)",
  fontWeight: 500,
  cursor: "pointer",
};

const ghostButtonStyle: CSSProperties = {
  ...secondaryButtonStyle,
  backgroundColor: "transparent",
  color: "var(--modal-accent)",
};

interface ParsedShare {
  kind: SharePayloadKind;
  data: LoadedJson;
  sharedBy: SharedBy;
  sharedAt?: number;
}

const ScannerView = ({
  onDecoded,
  onClose,
}: {
  onDecoded: (data: Uint8Array) => void;
  onClose: () => void;
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const loadingEnabled = useAppSelector(
    (state) => state.connect.qrLoadingAnimationEnabled !== false
  );
  const loadingAnimation = useAppSelector((state) =>
    resolveQrLoadingAnimation(state.connect.qrLoadingAnimation)
  );
  const progressBarEnabled = useAppSelector(
    (state) => state.connect.qrScanProgressBarEnabled === true
  );
  const [unlockPassword, setUnlockPassword] = useState("");
  const [unlocking, setUnlocking] = useState(false);

  const {
    progress,
    solveRate,
    result,
    needsPassphrase,
    wrongKey,
    retryKey,
    stale,
    error: readerError,
    add,
  } = useQrStreamReader({
    passphrase: unlockPassword.trim() || undefined,
    limits: { maxDecodedBytes: SHARE_INPUT_LIMIT },
  });
  const {
    videoRef,
    devices,
    cycle,
    switching,
    error: cameraError,
  } = useCameraReader({
    onSymbol: add,
    createDecoder: zxingDecoder,
  });

  useEffect(() => {
    if (cameraError) console.error("qr-stream camera:", cameraError);
    if (readerError) console.error("qr-stream reader:", readerError);
  }, [cameraError, readerError]);

  const collectedPercent = computeCollectedPercent(progress);
  const actualFraction = computeCollectedFraction(progress);
  const targetFraction = result ? 1 : actualFraction;
  const [displayProgress, setDisplayProgress] = useState(0);
  const animationStartRef = useRef<number | null>(null);

  const handleUnlock = async () => {
    if (!unlockPassword.trim()) return;
    setUnlocking(true);
    try {
      await retryKey(unlockPassword);
    } catch {
      // The hook surfaces a bad key through `wrongKey`.
    } finally {
      setUnlocking(false);
    }
  };

  // Start the visual clock on the first collected block (or the result, if
  // the first update is already the final one).
  useEffect(() => {
    if (!loadingEnabled) return;
    if (animationStartRef.current === null && targetFraction > 0) {
      animationStartRef.current = performance.now();
    }
  }, [loadingEnabled, targetFraction]);

  // Let the overlay run a 0-100 sweep over at least one second. Actual
  // progress is never sped up, so slow transfers are unchanged.
  useEffect(() => {
    if (!loadingEnabled) {
      setDisplayProgress(targetFraction);
      return;
    }
    if (animationStartRef.current === null) return;

    let raf = 0;
    let lastUpdate = 0;

    const tick = (now: number) => {
      const start = animationStartRef.current;
      const elapsedMs = start === null ? 0 : now - start;
      const next = computeDisplayedProgress(targetFraction, elapsedMs);

      if (now - lastUpdate >= 1000 / 30) {
        lastUpdate = now;
        setDisplayProgress(next);
      }

      // Caught up with the real progress: stop until progress moves.
      if (next >= targetFraction) {
        setDisplayProgress(targetFraction);
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [loadingEnabled, targetFraction]);

  // Keep the scanner open long enough to see the minimum sweep. The data is
  // already decoded; this only delays the cosmetic transition to review.
  useEffect(() => {
    if (!result) return;
    if (!loadingEnabled || displayProgress >= 1) {
      onDecoded(result.data);
    }
  }, [displayProgress, loadingEnabled, onDecoded, result]);
  const cameraMessage =
    cameraError?.code === "DECODER_FAILED"
      ? t("connect.decoderError")
      : cameraError
      ? t("connect.cameraError")
      : null;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "10px",
        width: "100%",
        color: "var(--modal-text)",
      }}
    >
      <h3 style={{ margin: 0, textAlign: "center" }}>
        {t("connect.receiveTitle")}
      </h3>

      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "300px",
          aspectRatio: "1 / 1",
          borderRadius: "10px",
          overflow: "hidden",
          backgroundColor: "#000",
        }}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          aria-label={t("connect.cameraPreview")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            backgroundColor: "#000",
          }}
        />
        {loadingEnabled && (
          <QrLoadingOverlay
            videoRef={videoRef}
            animation={loadingAnimation}
            progress={displayProgress}
          />
        )}
      </div>

      <label
        style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "6px",
          minHeight: "32px",
          fontSize: "12px",
          color: "var(--modal-text-muted)",
          cursor: "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={loadingEnabled}
          onChange={(event) =>
            dispatch(setQrLoadingAnimationEnabled(event.target.checked))
          }
          style={{
            width: "18px",
            height: "18px",
            accentColor: "var(--modal-accent)",
            cursor: "pointer",
          }}
        />
        {t("connect.loadingAnimation")} ·{" "}
        {t(qrLoadingAnimationLabelKey(loadingAnimation))}
      </label>

      {cameraMessage && (
        <span role="alert" style={{ color: "var(--modal-danger)", fontSize: "12px" }}>
          {cameraMessage}
        </span>
      )}
      {readerError && !wrongKey && (
        <span role="alert" style={{ color: "var(--modal-danger)", fontSize: "12px" }}>
          {t("connect.readerError")}
        </span>
      )}
      {stale && (
        <span role="status" style={{ color: "var(--modal-warning)", fontSize: "12px" }}>
          {t("connect.stale")}
        </span>
      )}

      {progressBarEnabled && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            width: "100%",
            maxWidth: "300px",
          }}
        >
          <progress
            value={collectedPercent}
            max={100}
            aria-valuetext={t("connect.scanProgressAria", {
              received: progress.received,
              total: progress.k,
              percent: collectedPercent,
            })}
            style={{ width: "100%", height: "7px" }}
          />
          <span
            role="status"
            aria-live="polite"
            style={{
              fontSize: "11px",
              color: "var(--modal-text-muted)",
              textAlign: "center",
            }}
          >
            {t("connect.blocks", {
              solved: progress.solved,
              total: progress.k,
              received: progress.received,
              rate: solveRate,
            })}
          </span>
        </div>
      )}
      <QrStreamReceiverPassphrase
        needsPassphrase={needsPassphrase}
        wrongKey={wrongKey}
        unlocking={unlocking}
        value={unlockPassword}
        onChange={setUnlockPassword}
        onUnlock={() => void handleUnlock()}
      />

      {!needsPassphrase && !wrongKey && (
        <span
          style={{ fontSize: "12px", color: "var(--modal-text-muted)", textAlign: "center" }}
        >
          {t("connect.scanningHint")}
        </span>
      )}

      {devices.length > 1 && (
        <button
          type="button"
          onClick={() => void cycle()}
          disabled={switching}
          style={{
            ...secondaryButtonStyle,
            cursor: switching ? "wait" : "pointer",
            opacity: switching ? 0.6 : 1,
          }}
        >
          {switching ? t("connect.switching") : t("connect.cameraSwitch")}
        </button>
      )}

      <button type="button" onClick={onClose} style={ghostButtonStyle}>
        {t("common.cancel")}
      </button>
    </div>
  );
};

export const QrStreamReceiverModal = ({ onClose }: { onClose: () => void }) => {
  const { t, locale } = useTranslation();
  const dispatch = useAppDispatch();
  const { addToast } = useToast();
  const ownDeviceId = useAppSelector((state) => state.connect.deviceId);
  const localAnthology = useAppSelector((state) => state.localAnthology);

  const [phase, setPhase] = useState<Phase>("scanning");
  const [parsed, setParsed] = useState<ParsedShare | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  const handleDecoded = useCallback(
    (data: Uint8Array) => {
      const decoded = decodeSharePayload(data);
      if (!decoded.ok) {
        setParseError(t(DECODE_ERROR_KEYS[decoded.reason]));
        setPhase("error");
        return;
      }
      setParsed({
        kind: decoded.kind,
        data: decoded.data,
        sharedBy: decoded.sharedBy,
        sharedAt: decoded.sharedAt,
      });
      setPhase("preview");
    },
    [t]
  );

  const resetToScanning = () => {
    setParsed(null);
    setParseError(null);
    setPhase("scanning");
  };

  const summary = useMemo(() => {
    if (!parsed) {
      return { anthologies: 0, memoirs: 0, items: [] as PreviewAnthology[] };
    }

    const items = buildPreviewItems(parsed.kind, parsed.data);
    return {
      anthologies: items.length,
      memoirs: items.reduce((sum, item) => sum + item.memoirCount, 0),
      items,
    };
  }, [parsed]);

  const scanDate =
    parsed?.sharedAt !== undefined
      ? formatScanDate(parsed.sharedAt, locale)
      : "";
  const anthologyLabel =
    summary.anthologies === 1
      ? t("connect.anthologyCountOne")
      : t("connect.anthologyCount", { count: summary.anthologies });
  const memoirLabel =
    summary.memoirs === 1
      ? t("connect.memoirCountOne")
      : t("connect.memoirCount", { count: summary.memoirs });
  const meta = [anthologyLabel, memoirLabel, scanDate]
    .filter(Boolean)
    .join(" · ");

  const snapshotContext = useMemo<SnapshotImportContext | null>(() => {
    if (!parsed) return null;
    return {
      local: localAnthology,
      senderDeviceId: parsed.sharedBy.deviceId,
      sharedAt: parsed.sharedAt,
    };
  }, [parsed, localAnthology]);

  const snapshotPlan = useMemo<SnapshotPlan>(
    () =>
      parsed && snapshotContext
        ? planSnapshotImport(parsed.data, snapshotContext)
        : EMPTY_SNAPSHOT_PLAN,
    [parsed, snapshotContext]
  );
  const updates = snapshotPlan.updates;
  const hasChanges =
    updates.length > 0 || snapshotPlan.newAddresses.length > 0;
  const singleUpdate = updates.length === 1 ? updates[0] : null;

  const confirmTitle = singleUpdate
    ? singleUpdate.relation === "older"
      ? t("connect.olderTitle")
      : singleUpdate.relation === "newer"
      ? t("connect.updateTitle")
      : t("connect.unknownTitle")
    : t("connect.updateManyTitle", { count: updates.length });

  const confirmAction = singleUpdate
    ? singleUpdate.relation === "older"
      ? t("connect.restoreAction")
      : singleUpdate.relation === "newer"
      ? t("connect.updateAction")
      : t("connect.replaceAction")
    : t("connect.updateAllAction");

  const formatTitle = (title: string): string => {
    const parsedTitle = parseContractTitle(title).title.trim();
    return parsedTitle || title || t("common.untitled");
  };

  const relationLabel = (relation: SnapshotRelation): string => {
    if (relation === "older") return t("connect.relationOlder");
    if (relation === "unknown") return t("connect.relationUnknown");
    return t("connect.relationNewer");
  };

  const memoirDelta = (entry: SnapshotEntry): string => {
    const parts: string[] = [];

    if (entry.addedMemoirs > 0) {
      parts.push(
        entry.addedMemoirs === 1
          ? t("connect.memoirAddedOne")
          : t("connect.memoirsAdded", { count: entry.addedMemoirs })
      );
    }
    if (entry.removedMemoirs > 0) {
      parts.push(
        entry.removedMemoirs === 1
          ? t("connect.memoirRemovedOne")
          : t("connect.memoirsRemoved", { count: entry.removedMemoirs })
      );
    }

    return parts.join(" · ");
  };

  const singleDelta = singleUpdate ? memoirDelta(singleUpdate) : "";
  const singleLoss =
    singleUpdate &&
    singleUpdate.relation === "older" &&
    singleUpdate.removedMemoirs > 0
      ? singleUpdate.removedMemoirs === 1
        ? t("connect.olderLossOne")
        : t("connect.olderLoss", { count: singleUpdate.removedMemoirs })
      : "";

  const performSnapshotImport = (confirmed: boolean) => {
    if (!parsed) return;

    try {
      const result = applySnapshotImport(dispatch, parsed.data, {
        local: localAnthology,
        senderDeviceId: parsed.sharedBy.deviceId,
        sharedAt: parsed.sharedAt,
        confirmed,
      });

      // New and orphaned copies still need a connection entry. Replaced
      // received copies are updated by the snapshot reducer.
      if (result.toMark.length > 0) {
        dispatch(
          markAnthologiesReceived({
            addresses: result.toMark,
            deviceId: parsed.sharedBy.deviceId,
            nametag: parsed.sharedBy.nametag,
            receivedAt: Date.now(),
            sharedAt: parsed.sharedAt,
          })
        );
      }

      if (parsed.sharedBy.deviceId === ownDeviceId) {
        addToast({
          title: t("connect.selfShare"),
          content: "",
          variant: "info",
        });
      } else {
        addToast({
          title: t("connect.snapshotApplied", {
            name: parsed.sharedBy.nametag,
          }),
          content: t("connect.snapshotAppliedDesc", {
            added: result.added,
            replaced: result.replaced,
          }),
          variant: "success",
          delay: 5000,
        });
      }

      onClose();
    } catch (error) {
      console.error("qr-stream import:", error);
      setParseError(t("connect.importFailed"));
      setPhase("error");
    }
  };

  const handleAccept = () => {
    if (!parsed) return;

    if (updates.length > 0) {
      setPhase("confirm");
      return;
    }

    if (snapshotPlan.newAddresses.length > 0) {
      performSnapshotImport(false);
      return;
    }

    addToast({
      title:
        parsed.sharedBy.deviceId === ownDeviceId
          ? t("connect.selfShare")
          : t("connect.upToDate"),
      content: "",
      variant: "info",
    });
    onClose();
  };

  return (
    <Modal
      show
      onHide={onClose}
      height="90dvh"
      maxWidth="min(362px, calc(100vw - 10px))"
      bodyPadding="0"
      contentPadding="5px"
      contentMargin="0"
      scrollable
    >
      {phase === "scanning" ? (
        <ScannerView onDecoded={handleDecoded} onClose={onClose} />
      ) : phase === "error" ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
            color: "var(--modal-text)",
            textAlign: "center",
          }}
        >
          <h3 style={{ margin: 0 }}>{t("connect.receiveTitle")}</h3>
          <p role="alert" style={{ margin: 0, color: "var(--modal-danger)" }}>
            {parseError}
          </p>
          <button
            type="button"
            onClick={resetToScanning}
            style={secondaryButtonStyle}
          >
            {t("connect.scanAgain")}
          </button>
          <button type="button" onClick={onClose} style={ghostButtonStyle}>
            {t("common.cancel")}
          </button>
        </div>
      ) : phase === "confirm" && parsed ? (
        <div
          data-confirm-phase
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "10px",
            width: "100%",
            maxWidth: "100%",
            boxSizing: "border-box",
            color: "var(--modal-text)",
            textAlign: "center",
          }}
        >
          <h3 style={{ margin: 0 }}>{confirmTitle}</h3>
          {singleUpdate && (
            <p
              translate="no"
              style={{
                margin: 0,
                fontWeight: 700,
                overflowWrap: "anywhere",
              }}
            >
              {formatTitle(singleUpdate.title)}
            </p>
          )}
          {scanDate && (
            <p
              style={{
                margin: 0,
                color: "var(--modal-text-muted)",
                fontSize: "12px",
              }}
            >
              {scanDate}
            </p>
          )}
          {singleLoss ? (
            <p
              role="alert"
              style={{
                margin: 0,
                color: "var(--modal-danger)",
                fontWeight: 600,
              }}
            >
              {singleLoss}
            </p>
          ) : singleDelta ? (
            <p
              style={{
                margin: 0,
                color:
                  singleUpdate && singleUpdate.removedMemoirs > 0
                    ? "var(--modal-danger)"
                    : "var(--modal-text-muted)",
                fontWeight: 600,
              }}
            >
              {singleDelta}
            </p>
          ) : null}
          {!singleUpdate && (
            <ul
              style={{
                margin: 0,
                paddingLeft: "18px",
                textAlign: "left",
                width: "100%",
                maxWidth: "320px",
                maxHeight: "min(30dvh, 240px)",
                overflowY: "auto",
                boxSizing: "border-box",
              }}
            >
              {updates.map((item) => (
                <li
                  key={item.address}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1fr) auto auto",
                    alignItems: "baseline",
                    gap: "8px",
                    lineHeight: 1.4,
                  }}
                >
                  <span
                    translate="no"
                    style={{ overflowWrap: "anywhere" }}
                  >
                    {formatTitle(item.title)}
                  </span>
                  <span
                    style={{
                      color: "var(--modal-text-muted)",
                      fontSize: "12px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {relationLabel(item.relation)}
                  </span>
                  <span
                    style={{
                      color:
                        item.removedMemoirs > 0
                          ? "var(--modal-danger)"
                          : "var(--modal-text-muted)",
                      fontSize: "12px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {memoirDelta(item)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {snapshotPlan.newAddresses.length > 0 && (
            <p
              style={{
                margin: 0,
                color: "var(--modal-text-muted)",
                fontSize: "13px",
              }}
            >
              {snapshotPlan.newAddresses.length === 1
                ? t("connect.newCountOne")
                : t("connect.newCount", {
                    count: snapshotPlan.newAddresses.length,
                  })}
            </p>
          )}
          <div style={buttonRowStyle}>
            <button
              type="button"
              onClick={() => performSnapshotImport(true)}
              style={primaryButtonStyle}
            >
              {confirmAction}
            </button>
            <button type="button" onClick={onClose} style={ghostButtonStyle}>
              {t("common.cancel")}
            </button>
          </div>
        </div>
      ) : parsed ? (
        <div
          data-preview-phase
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "10px",
            width: "100%",
            maxWidth: "100%",
            boxSizing: "border-box",
            color: "var(--modal-text)",
            textAlign: "center",
          }}
        >
          <h3 style={{ margin: 0 }}>
            <span
              translate="no"
              style={{
                color: "var(--modal-success)",
                textDecoration: "underline",
                textUnderlineOffset: "2px",
                overflowWrap: "anywhere",
              }}
            >
              {parsed.sharedBy.nametag}
            </span>{" "}
            {t("connect.sentThis")}
          </h3>
          <p
            style={{
              margin: 0,
              color: "var(--modal-text-muted)",
              fontSize: "13px",
            }}
          >
            {meta}
          </p>
          {updates.length > 0 && (
            <p
              role="status"
              style={{
                margin: 0,
                color: "var(--modal-text-muted)",
                fontSize: "13px",
                lineHeight: 1.4,
              }}
            >
              {updates.length === 1
                ? t("connect.updateCountOne")
                : t("connect.updateCount", { count: updates.length })}
            </p>
          )}
          {snapshotPlan.ownAddresses.length > 0 && (
            <p
              role="status"
              style={{
                margin: 0,
                color: "var(--modal-text-muted)",
                fontSize: "13px",
                lineHeight: 1.4,
              }}
            >
              {snapshotPlan.ownAddresses.length === 1
                ? t("connect.ownCountOne")
                : t("connect.ownCount", {
                    count: snapshotPlan.ownAddresses.length,
                  })}
            </p>
          )}
          {!hasChanges && (
            <p
              role="status"
              style={{
                margin: 0,
                color: "var(--modal-text-muted)",
                fontSize: "13px",
                lineHeight: 1.4,
              }}
            >
              {t("connect.upToDate")}
            </p>
          )}
          {summary.items.length > 0 && (
            <div
              data-preview-scroll
              style={{
                width: "100%",
                maxHeight: "min(40dvh, 360px)",
                overflowY: "auto",
                overscrollBehavior: "contain",
                WebkitOverflowScrolling: "touch",
                boxSizing: "border-box",
              }}
            >
              <PreviewCategoryTree
                items={summary.items}
                single={parsed.kind === "single"}
              />
            </div>
          )}

          {hasChanges ? (
            <>
              <button
                type="button"
                onClick={handleAccept}
                style={primaryButtonStyle}
              >
                {updates.length > 0
                  ? t("connect.continue")
                  : t("connect.addToMemory")}
              </button>
              <div style={buttonRowStyle}>
                <button
                  type="button"
                  onClick={resetToScanning}
                  style={secondaryButtonStyle}
                >
                  {t("connect.scanAgain")}
                </button>
                <button type="button" onClick={onClose} style={ghostButtonStyle}>
                  {t("common.cancel")}
                </button>
              </div>
            </>
          ) : (
            <div style={buttonRowStyle}>
              <button
                type="button"
                onClick={resetToScanning}
                style={primaryButtonStyle}
              >
                {t("connect.scanAgain")}
              </button>
              <button type="button" onClick={onClose} style={ghostButtonStyle}>
                {t("common.cancel")}
              </button>
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  );
};
