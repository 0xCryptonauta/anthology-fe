/**
 * One-time texture sources for the scan loading animations. The canvases are
 * cached at module scope so toggling the overlay off/on does not rebuild the
 * scratch masks.
 */

let scratchCanvas: HTMLCanvasElement | null = null;
let randomScratchCanvas: HTMLCanvasElement | null = null;
let asciiAtlasCanvas: HTMLCanvasElement | null = null;

type Random = () => number;

const makeRandom = (): Random => {
  let seed = 0x9e3779b9;
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const get2d = (
  canvas: HTMLCanvasElement,
  options?: CanvasRenderingContext2DSettings
): CanvasRenderingContext2D => {
  const ctx = canvas.getContext("2d", options);
  if (!ctx) throw new Error("2D canvas is not available");
  return ctx;
};

interface ScratchVariant {
  /** R value for a stroke, 0..1. */
  threshold: (
    cx: number,
    cy: number,
    cells: number,
    random: Random
  ) => number;
  /** Initial stroke direction in radians. */
  angle: (random: Random) => number;
  /** Order assigned to pixels no stroke covered, 0..1. */
  holeOrder: (x: number, y: number, size: number, random: Random) => number;
}

const DIAGONAL_SCRATCH: ScratchVariant = {
  threshold: (cx, cy, cells, random) =>
    ((cx + 0.5) + (cy + 0.5)) / (2 * cells) + (random() - 0.5) * 0.07,
  angle: (random) => Math.PI / 4 + (random() - 0.5) * 1.2,
  holeOrder: (x, y, size, random) => {
    const diagonal = (x + y) / (2 * size);
    return 0.88 + diagonal * 0.1 + random() * 0.015;
  },
};

const RANDOM_SCRATCH: ScratchVariant = {
  threshold: (_cx, _cy, _cells, random) => random(),
  angle: (random) => random() * Math.PI * 2,
  holeOrder: (_x, _y, _size, random) => 0.88 + random() * 0.115,
};

/**
 * Scratch-card mask. R = reveal order, G = scratched mask. The variant decides
 * whether strokes reveal in a diagonal sweep or in random order.
 */
const generateScratchMask = (
  variant: ScratchVariant,
  size = 512
): HTMLCanvasElement => {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = get2d(canvas, { willReadFrequently: true });

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const random = makeRandom();
  const cells = 20;
  const cellSize = size / cells;
  const strokesPerCell = 5;

  for (let cy = 0; cy < cells; cy++) {
    for (let cx = 0; cx < cells; cx++) {
      for (let s = 0; s < strokesPerCell; s++) {
        let x = (cx + 0.25 + random() * 0.5) * cellSize;
        let y = (cy + 0.25 + random() * 0.5) * cellSize;
        let angle = variant.angle(random);
        const segments = 3 + Math.floor(random() * 3);
        const width = 3.5 + random() * 7.5;
        const start = Math.min(
          0.975,
          Math.max(0.005, variant.threshold(cx, cy, cells, random))
        );
        const end = Math.min(0.995, start + 0.012 + random() * 0.016);

        const points: Array<[number, number]> = [[x, y]];
        for (let i = 0; i < segments; i++) {
          const step = cellSize * (0.3 + random() * 0.55);
          angle += (random() - 0.5) * 0.55;
          x += Math.cos(angle) * step;
          y += Math.sin(angle) * step;
          points.push([x, y]);
        }

        const gradient = ctx.createLinearGradient(
          points[0][0],
          points[0][1],
          x,
          y
        );
        gradient.addColorStop(
          0,
          `rgba(${Math.round(start * 255)},255,0,1)`
        );
        gradient.addColorStop(1, `rgba(${Math.round(end * 255)},255,0,1)`);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) {
          ctx.lineTo(points[i][0], points[i][1]);
        }
        ctx.stroke();
      }
    }
  }

  // Binarise the stroke mask and fill the gaps with late scratches.
  const image = ctx.getImageData(0, 0, size, size);
  const data = image.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;

      if (data[i + 1] > 0) {
        data[i + 1] = 255;
        data[i + 2] = 0;
        data[i + 3] = 255;
        continue;
      }

      const order = Math.min(
        0.995,
        variant.holeOrder(x, y, size, random)
      );

      data[i] = Math.round(order * 255);
      data[i + 1] = 255;
      data[i + 2] = 0;
      data[i + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  return canvas;
};

export const getScratchTextureSource = (): HTMLCanvasElement => {
  if (!scratchCanvas) {
    scratchCanvas = generateScratchMask(DIAGONAL_SCRATCH, 512);
  }
  return scratchCanvas;
};

export const getRandomScratchTextureSource = (): HTMLCanvasElement => {
  if (!randomScratchCanvas) {
    randomScratchCanvas = generateScratchMask(RANDOM_SCRATCH, 512);
  }
  return randomScratchCanvas;
};

/**
 * 10-glyph ASCII atlas: " .:-=+*#%@".
 */
const generateAsciiAtlas = (): HTMLCanvasElement => {
  const chars = " .:-=+*#%@";
  const cellWidth = 20;
  const cellHeight = 32;
  const canvas = document.createElement("canvas");
  canvas.width = chars.length * cellWidth;
  canvas.height = cellHeight;

  const ctx = get2d(canvas);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#fff";
  ctx.font =
    "bold 24px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(
      chars[i],
      i * cellWidth + cellWidth / 2,
      cellHeight / 2 + 1
    );
  }

  return canvas;
};

export const getAsciiAtlasSource = (): HTMLCanvasElement => {
  if (!asciiAtlasCanvas) asciiAtlasCanvas = generateAsciiAtlas();
  return asciiAtlasCanvas;
};
