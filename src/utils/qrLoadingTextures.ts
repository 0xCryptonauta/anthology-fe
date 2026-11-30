/**
 * One-time texture sources for the scan loading animations. The canvases are
 * cached at module scope so toggling the overlay off/on does not rebuild the
 * mycelium network or the scratch mask.
 */

let myceliumCanvas: HTMLCanvasElement | null = null;
let scratchCanvas: HTMLCanvasElement | null = null;
let asciiAtlasCanvas: HTMLCanvasElement | null = null;

const get2d = (
  canvas: HTMLCanvasElement,
  options?: CanvasRenderingContext2DSettings
): CanvasRenderingContext2D => {
  const ctx = canvas.getContext("2d", options);
  if (!ctx) throw new Error("2D canvas is not available");
  return ctx;
};

interface MyceliumSegment {
  x: number;
  y: number;
  nx: number;
  ny: number;
  width: number;
  depth: number;
  start: number;
  end: number;
}

/**
 * Fractal thread network. R = growth threshold, G = mask, B = branch depth.
 */
const generateMyceliumTexture = (
  threads = 32,
  size = 512
): HTMLCanvasElement => {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = get2d(canvas);

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  let seed = 0x9e3779b9;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const segments: MyceliumSegment[] = [];

  const grow = (
    x: number,
    y: number,
    angle: number,
    width: number,
    time: number,
    depth: number
  ) => {
    const steps = 24 + Math.floor(random() * 20);
    let px = x;
    let py = y;
    let a = angle;
    let t = time;

    for (let i = 0; i < steps; i++) {
      a += (random() - 0.5) * 0.62;

      const step = size * (0.010 + random() * 0.006);
      const nx = px + Math.cos(a) * step;
      const ny = py + Math.sin(a) * step;

      if (nx < 0 || nx > size || ny < 0 || ny > size) break;

      segments.push({
        x: px,
        y: py,
        nx,
        ny,
        width,
        depth,
        start: t,
        end: t + 1,
      });
      px = nx;
      py = ny;
      t += 1;

      if (depth > 0 && random() < 0.055) {
        const spread = (0.55 + random() * 0.65) * (random() < 0.5 ? -1 : 1);
        grow(
          px,
          py,
          a + spread,
          Math.max(0.55, width * 0.64),
          t + random() * 2,
          depth - 1
        );
      }
    }
  };

  const count = Math.max(8, Math.min(80, Math.round(threads)));
  const maxDepth = 3;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (random() - 0.5) * 0.18;
    const radius = size * (0.47 + random() * 0.05);
    const x = size / 2 + Math.cos(angle) * radius;
    const y = size / 2 + Math.sin(angle) * radius;
    const inward =
      Math.atan2(size / 2 - y, size / 2 - x) + (random() - 0.5) * 0.7;

    grow(x, y, inward, 1.4 + random() * 0.9, random() * 2, maxDepth);
  }

  let maxTime = 1;
  for (const segment of segments) {
    if (segment.end > maxTime) maxTime = segment.end;
  }
  // Leave headroom so every thread is fully grown at 100%.
  maxTime += 2;

  // Newest segments first; older parents overwrite the junctions.
  segments.sort((a, b) => b.start - a.start);

  for (const segment of segments) {
    const s = Math.round((segment.start / maxTime) * 255);
    const e = Math.round((segment.end / maxTime) * 255);
    // B carries depth: thinner tips are brighter than the thick roots.
    const brightness = Math.round(
      60 + 195 * ((maxDepth - segment.depth) / maxDepth)
    );
    const gradient = ctx.createLinearGradient(
      segment.x,
      segment.y,
      segment.nx,
      segment.ny
    );
    gradient.addColorStop(0, `rgba(${s},255,${brightness},1)`);
    gradient.addColorStop(1, `rgba(${e},255,${brightness},1)`);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = segment.width;
    ctx.beginPath();
    ctx.moveTo(segment.x, segment.y);
    ctx.lineTo(segment.nx, segment.ny);
    ctx.stroke();
  }

  return canvas;
};

export const getMyceliumTextureSource = (): HTMLCanvasElement => {
  if (!myceliumCanvas) myceliumCanvas = generateMyceliumTexture(32, 512);
  return myceliumCanvas;
};

/**
 * Diagonal scratch-card mask. R = reveal order, G = scratched mask.
 */
const generateScratchTexture = (size = 512): HTMLCanvasElement => {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = get2d(canvas, { willReadFrequently: true });

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  let seed = 0x9e3779b9;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const cells = 20;
  const cellSize = size / cells;
  const strokesPerCell = 5;

  for (let cy = 0; cy < cells; cy++) {
    for (let cx = 0; cx < cells; cx++) {
      const base =
        ((cx + 0.5) + (cy + 0.5)) / (2 * cells) +
        (random() - 0.5) * 0.035;

      for (let s = 0; s < strokesPerCell; s++) {
        let x = (cx + 0.25 + random() * 0.5) * cellSize;
        let y = (cy + 0.25 + random() * 0.5) * cellSize;
        let angle = Math.PI / 4 + (random() - 0.5) * 1.2;
        const segments = 3 + Math.floor(random() * 3);
        const width = 3.5 + random() * 7.5;
        const start = Math.min(
          0.975,
          Math.max(0.005, base + (random() - 0.5) * 0.07)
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

      const diagonal = (x + y) / (2 * size);
      const order = Math.min(
        0.995,
        0.88 + diagonal * 0.1 + random() * 0.015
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
  if (!scratchCanvas) scratchCanvas = generateScratchTexture(512);
  return scratchCanvas;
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
