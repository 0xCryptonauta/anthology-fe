import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import {
  clearQrGifMeta,
  setQrGifEnabled,
  setQrGifMeta,
} from "@src/store/slices/connectSlice";
import { clearQrGifArtCache, useGifArtSupport } from "@src/hooks/useQrGifArt";
import { deleteQrGif, getQrGif, putQrGif } from "@src/utils/qrGifStore";
import { formatQrGifSize, validateQrGifFile } from "@src/utils/qrArt";
import { settingsActionButtonStyle } from "./settingsStyles";
import { useToast } from "./Toast";
import { useTranslation } from "@src/i18n/useTranslation";

type QrGifError =
  | { kind: "type" }
  | { kind: "size"; size: number }
  | { kind: "save" }
  | { kind: "remove" };

export const QrGifSettings = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { addToast } = useToast();
  const gif = useAppSelector((state) => state.connect.qrGif ?? null);
  const support = useGifArtSupport(true);
  const unsupported = support === "none";

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<QrGifError | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // IndexedDB is the source of truth for the Blob; reconcile the persisted
  // metadata so a cleared browser store can't leave a phantom filename.
  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const stored = await getQrGif();
        if (cancelled) return;

        if (stored) {
          dispatch(
            setQrGifMeta({
              name: stored.name,
              size: stored.size,
              updatedAt: stored.updatedAt,
            })
          );
        } else {
          dispatch(clearQrGifMeta());
        }
      } catch {
        // Keep the persisted metadata when IndexedDB is unavailable.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Allow picking the same file again after an error or replacement.
    event.target.value = "";
    if (!file) return;

    const invalid = validateQrGifFile(file);
    if (invalid === "type") {
      setError({ kind: "type" });
      return;
    }
    if (invalid === "size") {
      setError({ kind: "size", size: file.size });
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const updatedAt = Date.now();
      await putQrGif(file, file.name || "art.gif", updatedAt);
      clearQrGifArtCache();
      dispatch(
        setQrGifMeta({
          name: file.name || "art.gif",
          size: file.size,
          updatedAt,
        })
      );
      // A newly chosen GIF is meant to be used; re-enable art if it was off.
      dispatch(setQrGifEnabled(true));
      addToast({
        title: t("settings.qrGifSaved"),
        content: "",
        variant: "success",
      });
    } catch {
      setError({ kind: "save" });
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    setBusy(true);
    setError(null);

    try {
      await deleteQrGif();
      clearQrGifArtCache();
      dispatch(clearQrGifMeta());
      addToast({
        title: t("settings.qrGifRemoved"),
        content: "",
        variant: "info",
      });
    } catch {
      setError({ kind: "remove" });
    } finally {
      setBusy(false);
    }
  };

  const errorText = (() => {
    if (!error) return null;
    switch (error.kind) {
      case "type":
        return t("settings.qrGifWrongType");
      case "size":
        return t("settings.qrGifTooLarge", {
          size: formatQrGifSize(error.size),
        });
      case "save":
        return t("settings.qrGifSaveFailed");
      case "remove":
        return t("settings.qrGifRemoveFailed");
    }
  })();

  const chooseDisabled = busy || unsupported || support === null;

  return (
    <div
      aria-busy={busy}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: "6px",
        maxWidth: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: "8px",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "baseline",
            gap: "4px",
            minWidth: 0,
            maxWidth: "170px",
            fontSize: "12px",
            color: "#94a3b8",
          }}
        >
          {gif ? (
            <>
              <span
                translate="no"
                title={gif.name}
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {gif.name}
              </span>
              <span style={{ flexShrink: 0 }}>{formatQrGifSize(gif.size)}</span>
            </>
          ) : (
            <span>{t("settings.qrGifNone")}</span>
          )}
        </span>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={chooseDisabled}
          style={{
            ...settingsActionButtonStyle,
            opacity: chooseDisabled ? 0.5 : 1,
            cursor: chooseDisabled ? "not-allowed" : "pointer",
          }}
        >
          {gif ? t("settings.qrGifReplace") : t("settings.qrGifChoose")}
        </button>

        {gif && (
          <button
            type="button"
            onClick={() => void handleRemove()}
            disabled={busy}
            style={{
              ...settingsActionButtonStyle,
              backgroundColor: "#7f1d1d",
              border: "1px solid #b91c1c",
              color: "white",
              opacity: busy ? 0.5 : 1,
              cursor: busy ? "not-allowed" : "pointer",
            }}
          >
            {t("settings.qrGifRemove")}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/gif,.gif"
        onChange={(event) => void handleFile(event)}
        style={{ display: "none" }}
      />

      {errorText && (
        <span
          role="alert"
          style={{
            fontSize: "12px",
            color: "#fca5a5",
            textAlign: "right",
          }}
        >
          {errorText}
        </span>
      )}

      {support === "none" && (
        <span
          role="status"
          style={{
            fontSize: "12px",
            color: "#fca5a5",
            textAlign: "right",
          }}
        >
          {t("settings.qrGifNoSupport")}
        </span>
      )}

      {support === "static" && (
        <span
          style={{
            fontSize: "12px",
            color: "#94a3b8",
            textAlign: "right",
          }}
        >
          {t("settings.qrGifStaticSupport")}
        </span>
      )}
    </div>
  );
};
