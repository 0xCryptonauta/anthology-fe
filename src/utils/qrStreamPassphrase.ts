export type PassphrasePrompt = "none" | "required" | "wrong";

/**
 * rc.4 reports an encrypted transfer as `needsPassphrase` before any key has
 * been tried; `wrongKey` only appears after an actual attempt. A wrong key is
 * the stronger signal, so it wins when both are set.
 */
export const resolvePassphrasePrompt = (
  needsPassphrase: boolean,
  wrongKey: boolean
): PassphrasePrompt => {
  if (wrongKey) return "wrong";
  if (needsPassphrase) return "required";
  return "none";
};
