import type { CSSProperties } from "react";
import { Form } from "react-bootstrap";
import { useAppDispatch, useAppSelector } from "@store/utils/hooks";
import {
  resetSocialEmbedConsent,
  setSocialEmbedAllowed,
} from "@store/slices/dappSlice";
import { SOCIAL_EMBED_PROVIDERS } from "@src/utils/socialEmbedProviders";
import { useTranslation } from "@src/i18n/useTranslation";
import "./SocialEmbedsSettingsContent.css";

const NO_ALLOWED_PROVIDERS: string[] = [];

/**
 * Per-provider embed permissions without any surrounding panel or trigger.
 * Rendered inline on the /privacy page.
 */
export const SocialEmbedsSettingsContent = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const allowed = useAppSelector(
    (s) => s.dapp.allowedSocialEmbeds ?? NO_ALLOWED_PROVIDERS
  );

  return (
    <>
      <div>
        {SOCIAL_EMBED_PROVIDERS.map((provider) => (
          <div key={provider.id} style={rowStyle}>
            <label
              htmlFor={`social-embed-${provider.id}`}
              style={providerLabelStyle}
            >
              {provider.name}
            </label>
            <Form.Check
              type="switch"
              className="social-embed-check form-check"
              id={`social-embed-${provider.id}`}
              checked={allowed.includes(provider.id)}
              style={{ color: "var(--modal-text)", marginTop: "2px" }}
              onChange={(event) =>
                dispatch(
                  setSocialEmbedAllowed({
                    provider: provider.id,
                    allowed: event.target.checked,
                  })
                )
              }
            />
            <a
              href={provider.policyUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={policyLinkStyle}
            >
              {t("settings.socialEmbedsPolicy", { provider: provider.name })}
            </a>
          </div>
        ))}
      </div>

      <p style={hintStyle}>{t("settings.socialEmbedsHint")}</p>

      <button
        type="button"
        onClick={() => dispatch(resetSocialEmbedConsent())}
        style={resetStyle}
      >
        {t("settings.socialEmbedsReset")}
      </button>
    </>
  );
};

const rowStyle: CSSProperties = {
  padding: "8px 0",
  borderBottom: "1px solid var(--modal-border)",
  textAlign: "center",
};

const providerLabelStyle: CSSProperties = {
  display: "block",
  fontSize: "0.95rem",
  fontWeight: 600,
  color: "var(--modal-text)",
  cursor: "pointer",
};

const policyLinkStyle: CSSProperties = {
  display: "block",
  marginTop: "2px",
  fontSize: "0.78rem",
  color: "var(--modal-accent)",
};

const hintStyle: CSSProperties = {
  fontSize: "0.78rem",
  lineHeight: 1.5,
  color: "var(--modal-text-muted)",
  margin: "12px 0",
  textAlign: "center",
};

const resetStyle: CSSProperties = {
  display: "block",
  margin: "12px auto 0",
  border: "1px solid var(--modal-control-border)",
  backgroundColor: "var(--modal-control)",
  color: "var(--modal-text)",
  borderRadius: "6px",
  padding: "7px 12px",
  fontSize: "0.8rem",
  fontWeight: 600,
  cursor: "pointer",
};
