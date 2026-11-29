import { useEffect, useState } from "react";
import type { QrStreamWriter } from "@orozcoh/qr-stream";
import type { GifArt, GifArtSupport } from "@orozcoh/qr-stream/gif";
import type { QrGifMeta } from "@src/store/slices/connectSlice";
import { MAX_QR_GIF_BYTES } from "@src/utils/qrArt";
import { getQrGif } from "@src/utils/qrGifStore";

export type QrGifArtStatus = "idle" | "loading" | "ready" | "error";

export interface QrGifArtState {
  art: GifArt | null;
  status: QrGifArtStatus;
  animated: boolean;
  truncated: boolean;
  frameCount: number;
}

const IDLE: QrGifArtState = {
  art: null,
  status: "idle",
  animated: false,
  truncated: false,
  frameCount: 0,
};

const LOADING: QrGifArtState = { ...IDLE, status: "loading" };
const ERROR: QrGifArtState = { ...IDLE, status: "error" };

/** One decoded GIF is kept in memory; the key ties it to the source + version. */
let cachedArt: { key: string; art: GifArt } | null = null;

export const clearQrGifArtCache = () => {
  cachedArt = null;
};

/** Detect GIF art support without pulling the decoder until it is needed. */
export const useGifArtSupport = (needed: boolean): GifArtSupport | null => {
  const [support, setSupport] = useState<GifArtSupport | null>(null);

  useEffect(() => {
    if (!needed) {
      setSupport(null);
      return;
    }

    let cancelled = false;

    void import("@orozcoh/qr-stream/gif")
      .then(({ gifArtSupport }) => {
        if (!cancelled) setSupport(gifArtSupport());
      })
      .catch(() => {
        if (!cancelled) setSupport("none");
      });

    return () => {
      cancelled = true;
    };
  }, [needed]);

  return support;
};

/**
 * Decode the Settings GIF at the writer's module size. The GIF Blob never
 * enters Redux and is only read when art is enabled.
 */
export const useQrGifArt = ({
  enabled,
  gif,
  writer,
  support,
}: {
  enabled: boolean;
  gif: QrGifMeta | null;
  writer: QrStreamWriter | null;
  support: GifArtSupport | null;
}): QrGifArtState => {
  const [state, setState] = useState<QrGifArtState>(IDLE);
  const gifUpdatedAt = gif?.updatedAt ?? null;
  const version = writer?.version ?? null;

  useEffect(() => {
    if (!enabled || gifUpdatedAt === null || version === null) {
      setState(IDLE);
      return;
    }
    if (!support || support === "none") {
      setState(IDLE);
      return;
    }

    const size = version * 4 + 17;
    const key = `${gifUpdatedAt}:${size}`;

    if (cachedArt?.key === key) {
      const art = cachedArt.art;
      setState({
        art,
        status: "ready",
        animated: art.animated,
        truncated: art.truncated,
        frameCount: art.frameCount,
      });
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    setState(LOADING);

    void (async () => {
      try {
        const stored = await getQrGif();
        if (!stored) throw new Error("QR GIF missing from storage");

        const { createGifArt } = await import("@orozcoh/qr-stream/gif");
        const art = await createGifArt(stored.blob, {
          size,
          maxSourceBytes: MAX_QR_GIF_BYTES,
          signal: controller.signal,
        });

        if (cancelled || controller.signal.aborted) return;

        cachedArt = { key, art };
        setState({
          art,
          status: "ready",
          animated: art.animated,
          truncated: art.truncated,
          frameCount: art.frameCount,
        });
      } catch (error) {
        if (cancelled || controller.signal.aborted) return;
        console.error("qr-stream art:", error);
        setState(ERROR);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [enabled, gifUpdatedAt, version, support]);

  return state;
};
