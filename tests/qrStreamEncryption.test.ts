import { describe, expect, test } from "bun:test";
import {
  WrongKeyError,
  createQrStreamReader,
  createQrStreamWriter,
} from "@orozcoh/qr-stream";

const collectUntilSolved = async (
  reader: ReturnType<typeof createQrStreamReader>,
  packets: AsyncGenerator<Uint8Array>
) => {
  for (let i = 0; i < 200; i++) {
    const next = await packets.next();
    if (next.done) break;
    reader.add(next.value);
    const progress = reader.progress();
    if (progress.k > 0 && progress.solved >= progress.k) break;
  }
};

describe("qr-stream passphrase roundtrip", () => {
  test("decrypts with the right password and rejects a wrong one", async () => {
    const bytes = new TextEncoder().encode(
      JSON.stringify({ hello: "world", secret: "anthology" })
    );
    const passphrase = "correct horse battery staple";

    const writer = await createQrStreamWriter(bytes, {
      filename: "secret.json",
      preset: "fast",
      passphrase,
    });
    expect(writer.encrypted).toBe(true);

    const reader = createQrStreamReader();
    await collectUntilSolved(reader, writer.packets());

    const wrong = await reader.result("not the passphrase").catch((error) => error);
    expect(wrong).toBeInstanceOf(WrongKeyError);

    const result = await reader.result(passphrase);
    expect(result).not.toBeNull();
    expect(new Uint8Array(result!.data)).toEqual(bytes);
  });

  test("leaves a clear stream readable without a passphrase", async () => {
    const bytes = new TextEncoder().encode("clear payload");
    const writer = await createQrStreamWriter(bytes, {
      filename: "clear.txt",
      preset: "fast",
    });
    expect(writer.encrypted).toBe(false);

    const reader = createQrStreamReader();
    await collectUntilSolved(reader, writer.packets());

    const result = await reader.result("");
    expect(result).not.toBeNull();
    expect(new Uint8Array(result!.data)).toEqual(bytes);
  });
});
