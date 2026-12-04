export const ENCRYPTED_JSON_FORMAT = "anthology-encrypted-json";
export const ENCRYPTED_JSON_VERSION = 1;
export const PBKDF2_ITERATIONS = 600_000;

const MIN_ITERATIONS = 100_000;
const MAX_ITERATIONS = 1_000_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;

export interface EncryptedJsonEnvelope {
  format: typeof ENCRYPTED_JSON_FORMAT;
  version: number;
  encrypted: true;
  kdf: "PBKDF2-SHA-256";
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

export class WrongPassphraseError extends Error {
  constructor() {
    super("The passphrase does not match or the file is corrupted.");
    this.name = "WrongPassphraseError";
  }
}

export class InvalidEncryptedJsonError extends Error {
  constructor(message = "The encrypted JSON file is invalid or unsupported.") {
    super(message);
    this.name = "InvalidEncryptedJsonError";
  }
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

/** Detect the marker before treating the file as a plain share payload. */
export const isEncryptedJson = (
  value: unknown
): value is EncryptedJsonEnvelope =>
  isRecord(value) &&
  value.format === ENCRYPTED_JSON_FORMAT &&
  value.version === ENCRYPTED_JSON_VERSION &&
  value.encrypted === true;

const assertEnvelope = (value: EncryptedJsonEnvelope): void => {
  if (value.kdf !== "PBKDF2-SHA-256") {
    throw new InvalidEncryptedJsonError("Unsupported key derivation.");
  }
  if (
    !Number.isInteger(value.iterations) ||
    value.iterations < MIN_ITERATIONS ||
    value.iterations > MAX_ITERATIONS
  ) {
    throw new InvalidEncryptedJsonError("Unsupported key derivation cost.");
  }
  for (const field of ["salt", "iv", "ciphertext"] as const) {
    if (typeof value[field] !== "string" || value[field].length === 0) {
      throw new InvalidEncryptedJsonError("The encrypted payload is incomplete.");
    }
  }
};

const toBase64 = (bytes: Uint8Array): string => {
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
};

const fromBase64 = (value: string): Uint8Array<ArrayBuffer> => {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
};

const deriveKey = async (
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
  usage: KeyUsage
): Promise<CryptoKey> => {
  const material = await crypto.subtle.importKey(
    "raw",
    encoder.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    [usage]
  );
};

export const encryptJson = async (
  data: object,
  passphrase: string
): Promise<EncryptedJsonEnvelope> => {
  if (!passphrase) {
    throw new InvalidEncryptedJsonError("A passphrase is required.");
  }

  const salt: Uint8Array<ArrayBuffer> = crypto.getRandomValues(
    new Uint8Array(SALT_BYTES)
  );
  const iv: Uint8Array<ArrayBuffer> = crypto.getRandomValues(
    new Uint8Array(IV_BYTES)
  );
  const key = await deriveKey(passphrase, salt, PBKDF2_ITERATIONS, "encrypt");
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(JSON.stringify(data))
  );

  return {
    format: ENCRYPTED_JSON_FORMAT,
    version: ENCRYPTED_JSON_VERSION,
    encrypted: true,
    kdf: "PBKDF2-SHA-256",
    iterations: PBKDF2_ITERATIONS,
    salt: toBase64(salt),
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(ciphertext)),
  };
};

export const decryptJson = async (
  envelope: EncryptedJsonEnvelope,
  passphrase: string
): Promise<unknown> => {
  assertEnvelope(envelope);

  let salt: Uint8Array<ArrayBuffer>;
  let iv: Uint8Array<ArrayBuffer>;
  let ciphertext: Uint8Array<ArrayBuffer>;
  try {
    salt = fromBase64(envelope.salt);
    iv = fromBase64(envelope.iv);
    ciphertext = fromBase64(envelope.ciphertext);
  } catch {
    throw new InvalidEncryptedJsonError();
  }

  const key = await deriveKey(
    passphrase,
    salt,
    envelope.iterations,
    "decrypt"
  );

  try {
    const plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      ciphertext
    );
    return JSON.parse(decoder.decode(plaintext));
  } catch (error) {
    if ((error as Error)?.name === "OperationError") {
      throw new WrongPassphraseError();
    }
    throw new InvalidEncryptedJsonError();
  }
};
