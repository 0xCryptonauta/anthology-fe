import { useEffect, useRef } from "react";
import type { QrVideoRef } from "@orozcoh/qr-stream/react";
import type { QrLoadingAnimation } from "@src/utils/qrLoadingAnimations";
import {
  createQrLoadingRenderer,
  type QrLoadingRenderer,
} from "@src/utils/qrLoadingRenderer";

/**
 * Decorative canvas over the receiver camera. The raw <video> is still the
 * decoder feed; this only paints the selected animation on top.
 */
export const QrLoadingOverlay = ({
  videoRef,
  animation,
  progress,
}: {
  videoRef: QrVideoRef;
  animation: QrLoadingAnimation;
  progress: number;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<QrLoadingRenderer | null>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    rendererRef.current?.setProgress(progress);
  }, [progress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let retry = 0;
    let renderer: QrLoadingRenderer | null = null;

    const start = () => {
      const video = videoRef.current;
      if (!video) {
        retry = requestAnimationFrame(start);
        return;
      }

      renderer = createQrLoadingRenderer({
        canvas,
        video,
        animation,
        reducedMotion,
      });
      rendererRef.current = renderer;
      renderer?.setProgress(progressRef.current);
    };

    start();

    return () => {
      cancelAnimationFrame(retry);
      rendererRef.current = null;
      renderer?.destroy();
    };
  }, [animation, videoRef]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        borderRadius: "10px",
        overflow: "hidden",
        // 15% transparent, so the camera stays faintly visible through the
        // dark coatings while aiming.
        opacity: 0.85,
        pointerEvents: "none",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
    </div>
  );
};
