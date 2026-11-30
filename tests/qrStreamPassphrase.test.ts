import { describe, expect, test } from "bun:test";
import { resolvePassphrasePrompt } from "../src/utils/qrStreamPassphrase";

describe("resolvePassphrasePrompt", () => {
  test("is idle while the transfer is not waiting for a key", () => {
    expect(resolvePassphrasePrompt(false, false)).toBe("none");
  });

  test("asks for the passphrase once the transfer is complete and locked", () => {
    expect(resolvePassphrasePrompt(true, false)).toBe("required");
  });

  test("shows the wrong-key message after a failed unlock", () => {
    expect(resolvePassphrasePrompt(true, true)).toBe("wrong");
  });

  test("treats a wrong-key signal as a prompt even without the flag", () => {
    expect(resolvePassphrasePrompt(false, true)).toBe("wrong");
  });
});
