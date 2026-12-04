import { useId, useState, type ReactNode } from "react";
import { useTranslation } from "@src/i18n/useTranslation";

const linkButtonStyle = {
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

const actionButtonStyle = {
  minHeight: "36px",
  padding: "6px 12px",
  borderRadius: "8px",
  border: "1px solid var(--modal-control-border)",
  backgroundColor: "var(--modal-control)",
  color: "var(--modal-text)",
  fontSize: "12px",
  fontWeight: 600,
  cursor: "pointer",
} as const;

/** Shared optional passphrase editor for QR shares and encrypted JSON. */
export const PassphraseControl = ({
  passphrase,
  onPassphraseChange,
  leading,
  disabled = false,
  hint,
}: {
  passphrase: string;
  onPassphraseChange: (value: string) => void;
  /** Optional control shown to the left of the Add Passphrase action. */
  leading?: ReactNode;
  /** Freeze the value while a GIF export is using the current snapshot. */
  disabled?: boolean;
  /** Context-specific helper text. */
  hint?: string;
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(passphrase);
  const panelId = useId();

  const toggle = () => {
    if (!open) setDraft(passphrase);
    setOpen((value) => !value);
  };

  const apply = () => {
    onPassphraseChange(draft);
    setOpen(false);
  };

  const remove = () => {
    onPassphraseChange("");
    setDraft("");
    setOpen(false);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: leading ? "space-evenly" : "center",
          gap: "8px",
          width: "100%",
        }}
      >
        {leading}
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={panelId}
          style={linkButtonStyle}
        >
          {passphrase ? t("connect.passwordSet") : t("connect.addPassword")}
        </button>
      </div>

      {open && (
        <div
          id={panelId}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            width: "100%",
          }}
        >
          <input
            type="password"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            disabled={disabled}
            placeholder={t("connect.passwordPlaceholder")}
            aria-label={t("connect.passwordLabel")}
            autoComplete="off"
            spellCheck={false}
            style={{
              width: "100%",
              minHeight: "40px",
              padding: "8px 10px",
              borderRadius: "8px",
              border: "1px solid var(--modal-control-border)",
              backgroundColor: disabled
                ? "var(--modal-surface)"
                : "var(--modal-control)",
              color: "var(--modal-text)",
              fontSize: "14px",
              boxSizing: "border-box",
              cursor: disabled ? "not-allowed" : "text",
            }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <button
              type="button"
              onClick={apply}
              disabled={disabled}
              style={{
                ...actionButtonStyle,
                cursor: disabled ? "not-allowed" : "pointer",
                opacity: disabled ? 0.6 : 1,
              }}
            >
              {t("connect.passwordApply")}
            </button>
            {passphrase && (
              <button
                type="button"
                onClick={remove}
                disabled={disabled}
                style={{
                  ...actionButtonStyle,
                  backgroundColor: "#2d1517",
                  border: "1px solid var(--modal-danger-fill)",
                  color: "var(--modal-danger)",
                  cursor: disabled ? "not-allowed" : "pointer",
                  opacity: disabled ? 0.6 : 1,
                }}
              >
                {t("common.remove")}
              </button>
            )}
          </div>
          <span
            style={{
              fontSize: "11px",
              color: "var(--modal-text-muted)",
              lineHeight: 1.3,
            }}
          >
            {hint ?? t("connect.passwordHint")}
          </span>
        </div>
      )}
    </div>
  );
};
