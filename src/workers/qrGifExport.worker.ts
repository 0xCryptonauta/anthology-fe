import { isQrStreamError } from "@orozcoh/qr-stream";
import {
  runQrGifExport,
  type QrGifWorkerRequest,
  type QrGifWorkerResponse,
} from "@src/utils/qrGifExportJob";

type WorkerScope = {
  postMessage(message: QrGifWorkerResponse, transfer?: Transferable[]): void;
  onmessage: ((event: MessageEvent<QrGifWorkerRequest>) => void) | null;
};

const scope = self as unknown as WorkerScope;
let controller: AbortController | null = null;

scope.onmessage = (event) => {
  const message = event.data;

  if (message.type === "cancel") {
    controller?.abort();
    return;
  }

  if (message.type !== "start") return;

  controller?.abort();
  const current = new AbortController();
  controller = current;

  void runQrGifExport(message.job, {
    signal: current.signal,
    onProgress: (progress) =>
      scope.postMessage({ type: "progress", progress }),
  })
    .then((result) => {
      if (current.signal.aborted) {
        scope.postMessage({ type: "cancelled" });
        return;
      }

      scope.postMessage(
        { type: "done", bytes: result.bytes },
        [result.bytes.buffer as ArrayBuffer]
      );
    })
    .catch((error) => {
      if (current.signal.aborted) {
        scope.postMessage({ type: "cancelled" });
        return;
      }

      scope.postMessage({
        type: "error",
        ...(isQrStreamError(error)
          ? {
              code: error.code,
              details: error.details,
            }
          : {}),
        message: error instanceof Error ? error.message : String(error),
      });
    })
    .finally(() => {
      if (controller === current) controller = null;
    });
};
