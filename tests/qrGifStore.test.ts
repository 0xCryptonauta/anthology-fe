import { beforeEach, describe, expect, test } from "bun:test";
import "fake-indexeddb/auto";
import { deleteQrGif, getQrGif, putQrGif } from "../src/utils/qrGifStore";

const makeGif = (bytes = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61]) =>
  new Blob([new Uint8Array(bytes)], { type: "image/gif" });

describe("qrGifStore", () => {
  beforeEach(async () => {
    await deleteQrGif();
  });

  test("returns null when no GIF is stored", async () => {
    expect(await getQrGif()).toBeNull();
  });

  test("stores and retrieves the GIF blob and metadata", async () => {
    const file = makeGif();
    await putQrGif(file, "art.gif", 1234);

    const stored = await getQrGif();
    expect(stored).not.toBeNull();
    expect(stored?.name).toBe("art.gif");
    expect(stored?.size).toBe(file.size);
    expect(stored?.updatedAt).toBe(1234);
    expect(stored?.blob.type).toBe("image/gif");
    expect(new Uint8Array(await stored!.blob.arrayBuffer())).toEqual(
      new Uint8Array(await file.arrayBuffer())
    );
  });

  test("replaces the previously stored GIF", async () => {
    await putQrGif(makeGif(), "one.gif", 1);
    await putQrGif(makeGif([1, 2, 3]), "two.gif", 2);

    const stored = await getQrGif();
    expect(stored?.name).toBe("two.gif");
    expect(stored?.size).toBe(3);
    expect(stored?.updatedAt).toBe(2);
  });

  test("deletes the stored GIF", async () => {
    await putQrGif(makeGif(), "art.gif", 1);
    await deleteQrGif();
    expect(await getQrGif()).toBeNull();
  });
});
