import { useTranslation } from "@src/i18n/useTranslation";
import {
  getSocialEmbedProvider,
  type SocialEmbedProvider,
} from "@src/utils/socialEmbedProviders";

/**
 * Consent gate shared by every third-party embed, including the playlist
 * iframe that bypassed EmbedRenderer before.
 */
export const SocialEmbedConsent = ({
  providerId,
  sourceUrl,
  onLoadOnce,
  onAlwaysAllow,
}: {
  providerId: SocialEmbedProvider;
  sourceUrl: string;
  onLoadOnce: () => void;
  onAlwaysAllow: () => void;
}) => {
  const { t } = useTranslation();
  const provider = getSocialEmbedProvider(providerId);
  const providerName = provider?.name ?? providerId;

  return (
    <div
      style={{
        width: "100%",
        padding: "14px",
        borderRadius: "8px",
        border: "1px solid #cbd5e1",
        backgroundColor: "#f1f5f9",
        color: "#111827",
        textAlign: "center",
        boxSizing: "border-box",
      }}
    >
      <p style={{ margin: "0 0 6px", fontWeight: 600, fontSize: "0.95rem" }}>
        {t("embed.consentTitle", { provider: providerName })}
      </p>
      <p
        style={{
          margin: "0 0 10px",
          fontSize: "0.85rem",
          lineHeight: 1.45,
          color: "#334155",
        }}
      >
        {t("embed.consentBody", { provider: providerName })}
      </p>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "8px",
          marginBottom: "10px",
        }}
      >
        <button
          type="button"
          onClick={onLoadOnce}
          style={{
            backgroundColor: "#111827",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            padding: "6px 12px",
            fontSize: "0.8rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {t("embed.loadOnce")}
        </button>
        <button
          type="button"
          onClick={onAlwaysAllow}
          style={{
            backgroundColor: "#e2e8f0",
            color: "#111827",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
            padding: "6px 12px",
            fontSize: "0.8rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {t("embed.alwaysAllow", { provider: providerName })}
        </button>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "12px",
          fontSize: "0.8rem",
        }}
      >
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "#1d4ed8" }}
        >
          {t("embed.openOn", { provider: providerName })}
        </a>
        {provider && (
          <a
            href={provider.policyUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#1d4ed8" }}
          >
            {t("embed.officialPolicy")}
          </a>
        )}
      </div>

      <p style={{ margin: "8px 0 0", fontSize: "0.75rem", color: "#475569" }}>
        {t("embed.policyHint")}
      </p>
    </div>
  );
};
