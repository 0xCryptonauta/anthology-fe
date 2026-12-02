import { SkinType } from "@src/types/common";
import React from "react";
import { useTranslation } from "@src/i18n/useTranslation";

// Define the component props interface
interface SelectorProps {
  value: SkinType;
  onChange: (value: SkinType) => void;
  disabled?: boolean;
}

// Kept in English on purpose (product terms) so the control stays compact on
// mobile in every language — "Media" / "Playlist" never grow into long words.
const skinOptions = ["media", "text", "json", "list", "playlist"];

// Define the component
export const SkinSelector = ({
  value,
  onChange,
  disabled = false,
}: SelectorProps) => {
  const { t } = useTranslation();

  // Handle the change event
  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = event.target.value as unknown as SkinType;
    onChange(selectedValue);
  };

  return (
    <select
      value={value}
      onChange={handleChange}
      disabled={disabled}
      translate="no"
      aria-label={t("a11y.skinSelector")}
      style={{
        height: "36px",
        backgroundColor: "var(--modal-control)",
        color: "var(--modal-text)",
        colorScheme: "dark",
        padding: "0 8px",
        borderRadius: "8px",
        border: "1px solid var(--modal-control-border)",
        fontSize: "14px",
        fontWeight: 500,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.7 : 1,
        outline: "none",
        transition: "all 0.2s ease",
        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
      }}
    >
      {skinOptions.map((option) => (
        <option
          key={option}
          value={option}
          style={{ backgroundColor: "var(--modal-surface)", color: "var(--modal-text)" }}
        >
          {option[0].toUpperCase() + option.slice(1)}
        </option>
      ))}
    </select>
  );
};
