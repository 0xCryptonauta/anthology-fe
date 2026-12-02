import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "@src/i18n/useTranslation";
import { resolvePassphrasePrompt } from "@src/utils/qrStreamPassphrase";

const toggleStyle = {
  background: "none",
  border: "none",
  padding: 0,
  minHeight: "32px",
  color: "var(--modal-accent)",
  fontSize: "13px",
  fontWeight: 600,
  textDecoration: "underline",
  cursor: "pointer",
} as const;

const inputStyle = {
  width: "100%",
  minHeight: "40px",
  padding: "8px 10px",
  borderRadius: "8px",
  border: "1px solid var(--modal-control-border)",
  backgroundColor: "var(--modal-control)",
  color: "var(--modal-text)",
  fontSize: "14px",
  boxSizing: "border-box",
} as const;

const unlockStyle = {
  minHeight: "40px",
  padding: "8px 12px",
  borderRadius: "8px",
  border: "none",
  backgroundColor: "var(--modal-accent)",
  color: "var(--modal-accent-ink)",
  fontSize: "13px",
  fontWeight: 600,
} as const;

export const QrStreamReceiverPassphrase = ({
  needsPassphrase,
  wrongKey,
  unlocking,
  value,
  onChange,
  onUnlock,
}: {
  needsPassphrase: boolean;
  wrongKey: boolean;
  unlocking: boolean;
  value: string;
  onChange: (value: string) => void;
  onUnlock: () => void;
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const inputId = useId();
  const warningId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const wasForcedRef = useRef(false);
  const prompt = resolvePassphrasePrompt(needsPassphrase, wrongKey);
  const forced = prompt !== "none";

  // rc.4 solves the fountain before it knows a key is missing. Open the field
  // as soon as that happens so a 100% bar never becomes a dead end, but do not
  // steal focus from whatever the user is doing.
  useEffect(() => {
    if (forced && !wasForcedRef.current) {
      wasForcedRef.current = true;
      setOpen(true);
    }
    if (!forced) wasForcedRef.current = false;
  }, [forced]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) requestAnimationFrame(() => inputRef.current?.focus());
  };

  const canUnlock = forced && value.trim().length > 0 && !unlocking;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        width: "100%",
        maxWidth: "300px",
      }}
    >
      {forced && (
        <span
          id={warningId}
          role="alert"
          style={{
            fontSize: "12px",
            fontWeight: 600,
            textAlign: "center",
            color:
              prompt === "wrong"
                ? "var(--modal-danger)"
                : "var(--modal-warning)",
          }}
        >
          {prompt === "wrong"
            ? t("connect.wrongPassword")
            : t("connect.passwordRequired")}
        </span>
      )}

      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        style={toggleStyle}
      >
        <span aria-hidden="true">{open ? "▾" : "▸"}</span>{" "}
        {value ? t("connect.passwordSet") : t("connect.passwordLabel")}
      </button>

      {open && (
        <form
          id={panelId}
          onSubmit={(event) => {
            event.preventDefault();
            if (canUnlock) onUnlock();
          }}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            width: "100%",
          }}
        >
          <label htmlFor={inputId} className="visually-hidden">
            {t("connect.passwordLabel")}
          </label>
          <input
            ref={inputRef}
            id={inputId}
            type="password"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={t("connect.passwordPlaceholder")}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={prompt === "wrong"}
            aria-describedby={forced ? warningId : undefined}
            style={inputStyle}
          />
          {forced && (
            <button
              type="submit"
              disabled={!canUnlock}
              style={{
                ...unlockStyle,
                cursor: canUnlock ? "pointer" : "not-allowed",
                opacity: canUnlock ? 1 : 0.6,
              }}
            >
              {unlocking ? t("connect.unlocking") : t("connect.unlock")}
            </button>
          )}
        </form>
      )}
    </div>
  );
};
