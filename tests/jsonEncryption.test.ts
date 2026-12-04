import { describe, expect, test } from "bun:test";
import {
  decryptJson,
  ENCRYPTED_JSON_FORMAT,
  encryptJson,
  InvalidEncryptedJsonError,
  isEncryptedJson,
  PBKDF2_ITERATIONS,
  WrongPassphraseError,
} from "../src/utils/jsonEncryption";

const DATA = { hello: "world", memoirs: [{ title: "A", content: "B" }] };
const PASSPHRASE = "correct horse battery staple";

describe("jsonEncryption", () => {
  test("round-trips a JSON object with the right passphrase", async () => {
    const envelope = await encryptJson(DATA, PASSPHRASE);

    expect(envelope.format).toBe(ENCRYPTED_JSON_FORMAT);
    expect(envelope.encrypted).toBe(true);
    expect(envelope.iterations).toBe(PBKDF2_ITERATIONS);
    expect(envelope.ciphertext).not.toContain("world");

    await expect(decryptJson(envelope, PASSPHRASE)).resolves.toEqual(DATA);
  });

  test("rejects a wrong passphrase", async () => {
    const envelope = await encryptJson(DATA, PASSPHRASE);

    await expect(decryptJson(envelope, "not the passphrase")).rejects.toBeInstanceOf(
      WrongPassphraseError
    );
  });

  test("rejects an unsupported iteration count", async () => {
    const envelope = await encryptJson(DATA, PASSPHRASE);

    await expect(
      decryptJson({ ...envelope, iterations: 10 }, PASSPHRASE)
    ).rejects.toBeInstanceOf(InvalidEncryptedJsonError);
  });

  test("detects the encrypted marker and leaves plain payloads alone", async () => {
    const envelope = await encryptJson(DATA, PASSPHRASE);

    expect(isEncryptedJson(envelope)).toBe(true);
    expect(isEncryptedJson(DATA)).toBe(false);
    expect(isEncryptedJson(null)).toBe(false);
    expect(isEncryptedJson({ format: ENCRYPTED_JSON_FORMAT })).toBe(false);
  });
});
