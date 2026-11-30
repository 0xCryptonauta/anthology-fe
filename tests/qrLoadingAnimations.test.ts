import { describe, expect, test } from "bun:test";
import {
  DEFAULT_QR_LOADING_ANIMATION,
  QR_LOADING_ANIMATIONS,
  isQrLoadingAnimation,
  qrLoadingAnimationLabelKey,
  resolveQrLoadingAnimation,
} from "../src/utils/qrLoadingAnimations";

describe("qrLoadingAnimations", () => {
  test("ships exactly the four kept effects", () => {
    expect(QR_LOADING_ANIMATIONS.map((animation) => animation.id)).toEqual([
      "ink-bloom",
      "scratch",
      "random-scratch",
      "ascii-bloom",
    ]);
  });

  test("defaults to ink bloom", () => {
    expect(DEFAULT_QR_LOADING_ANIMATION).toBe("ink-bloom");
  });

  test("repairs missing or unknown persisted values", () => {
    expect(resolveQrLoadingAnimation(undefined)).toBe("ink-bloom");
    expect(resolveQrLoadingAnimation("mycelium")).toBe("ink-bloom");
    expect(resolveQrLoadingAnimation("unknown")).toBe("ink-bloom");
    expect(resolveQrLoadingAnimation(42)).toBe("ink-bloom");
    expect(resolveQrLoadingAnimation("random-scratch")).toBe("random-scratch");
  });

  test("guards the animation id", () => {
    expect(isQrLoadingAnimation("scratch")).toBe(true);
    expect(isQrLoadingAnimation("random-scratch")).toBe(true);
    expect(isQrLoadingAnimation("ascii-bloom")).toBe(true);
    expect(isQrLoadingAnimation("mycelium")).toBe(false);
    expect(isQrLoadingAnimation("")).toBe(false);
    expect(isQrLoadingAnimation(null)).toBe(false);
  });

  test("maps every option to a settings label key", () => {
    for (const animation of QR_LOADING_ANIMATIONS) {
      expect(qrLoadingAnimationLabelKey(animation.id)).toBe(
        animation.labelKey
      );
    }
  });
});
