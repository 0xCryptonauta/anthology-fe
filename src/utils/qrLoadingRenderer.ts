import type { QrLoadingAnimation } from "./qrLoadingAnimations";
import {
  QR_LOADING_FRAGMENT_PRELUDE,
  QR_LOADING_SHADERS,
} from "./qrLoadingShaders";
import {
  getAsciiAtlasSource,
  getMyceliumTextureSource,
  getScratchTextureSource,
} from "./qrLoadingTextures";

const VERTEX_SOURCE = `#version 300 es
in vec2 a_position;
out vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const TARGET_FPS = 30;
const MAX_DPR = 2;

interface QrLoadingRendererOptions {
  canvas: HTMLCanvasElement;
  video: HTMLVideoElement;
  animation: QrLoadingAnimation;
  reducedMotion?: boolean;
}

export interface QrLoadingRenderer {
  setProgress(value: number): void;
  destroy(): void;
}

const compileShader = (
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader => {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to create shader");

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "Unknown shader compile error";
    gl.deleteShader(shader);
    throw new Error(log);
  }

  return shader;
};

const createTexture = (
  gl: WebGL2RenderingContext,
  source: TexImageSource | null
): WebGLTexture => {
  const texture = gl.createTexture();
  if (!texture) throw new Error("Unable to create texture");

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  if (source) {
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      source
    );
  } else {
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 255])
    );
  }

  return texture;
};

const getAnimationTextureSource = (
  animation: QrLoadingAnimation
): HTMLCanvasElement | null => {
  switch (animation) {
    case "mycelium":
      return getMyceliumTextureSource();
    case "scratch":
      return getScratchTextureSource();
    case "ascii-bloom":
      return getAsciiAtlasSource();
    case "ink-bloom":
      return null;
  }
};

/**
 * Cosmetic WebGL2 overlay for the receiver camera preview. It samples the same
 * video element the decoder reads, so it never affects scanning. Returns null
 * when WebGL2 or the shader is unavailable; the raw camera stays visible.
 */
export const createQrLoadingRenderer = ({
  canvas,
  video,
  animation,
  reducedMotion = false,
}: QrLoadingRendererOptions): QrLoadingRenderer | null => {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  canvas.style.opacity = "1";

  let program: WebGLProgram | null = null;
  let vertexShader: WebGLShader | null = null;
  let fragmentShader: WebGLShader | null = null;
  let vao: WebGLVertexArrayObject | null = null;
  let positionBuffer: WebGLBuffer | null = null;
  let videoTexture: WebGLTexture | null = null;
  let animationTexture: WebGLTexture | null = null;
  let raf = 0;
  let destroyed = false;
  let progress = 0;
  let lastDraw = 0;
  const startTime = performance.now();

  const cleanup = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;

    if (videoTexture) gl.deleteTexture(videoTexture);
    if (animationTexture) gl.deleteTexture(animationTexture);
    if (positionBuffer) gl.deleteBuffer(positionBuffer);
    if (vao) gl.deleteVertexArray(vao);
    if (program) gl.deleteProgram(program);
    if (vertexShader) gl.deleteShader(vertexShader);
    if (fragmentShader) gl.deleteShader(fragmentShader);

    videoTexture = null;
    animationTexture = null;
    positionBuffer = null;
    vao = null;
    program = null;
    vertexShader = null;
    fragmentShader = null;
  };

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    destroyed = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    canvas.style.opacity = "0";
  };

  try {
    vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SOURCE);
    fragmentShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `#version 300 es\n${QR_LOADING_FRAGMENT_PRELUDE}\n${QR_LOADING_SHADERS[animation]}`
    );

    program = gl.createProgram();
    if (!program) throw new Error("Unable to create program");

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.bindAttribLocation(program, 0, "a_position");
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(
        gl.getProgramInfoLog(program) ?? "Unknown program link error"
      );
    }

    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    vertexShader = null;
    fragmentShader = null;

    vao = gl.createVertexArray();
    if (!vao) throw new Error("Unable to create vertex array");
    gl.bindVertexArray(vao);

    positionBuffer = gl.createBuffer();
    if (!positionBuffer) throw new Error("Unable to create vertex buffer");
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    gl.activeTexture(gl.TEXTURE0);
    videoTexture = createTexture(gl, null);

    const animationSource = getAnimationTextureSource(animation);
    if (animationSource) {
      gl.activeTexture(gl.TEXTURE1);
      animationTexture = createTexture(gl, animationSource);
    }

    const uniforms = {
      video: gl.getUniformLocation(program, "u_video"),
      mycelium: gl.getUniformLocation(program, "u_mycelium"),
      scratch: gl.getUniformLocation(program, "u_scratch"),
      ascii: gl.getUniformLocation(program, "u_ascii"),
      resolution: gl.getUniformLocation(program, "u_resolution"),
      videoSize: gl.getUniformLocation(program, "u_videoSize"),
      progress: gl.getUniformLocation(program, "u_progress"),
      time: gl.getUniformLocation(program, "u_time"),
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      gl.viewport(0, 0, width, height);
    };

    const render = (now: number) => {
      if (destroyed) return;
      raf = requestAnimationFrame(render);

      if (now - lastDraw < 1000 / TARGET_FPS) return;
      lastDraw = now;

      resize();

      const videoReady =
        video.readyState >= 2 &&
        video.videoWidth > 0 &&
        video.videoHeight > 0;

      if (!videoReady) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        return;
      }

      gl.useProgram(program);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, videoTexture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        video
      );
      gl.uniform1i(uniforms.video, 0);
      gl.uniform2f(uniforms.videoSize, video.videoWidth, video.videoHeight);

      if (animationTexture) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, animationTexture);
        gl.uniform1i(uniforms.mycelium, 1);
        gl.uniform1i(uniforms.scratch, 1);
        gl.uniform1i(uniforms.ascii, 1);
      }

      gl.uniform1f(uniforms.progress, progress);
      gl.uniform1f(
        uniforms.time,
        reducedMotion ? 0 : (now - startTime) / 1000
      );
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);

      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    canvas.addEventListener("webglcontextlost", handleContextLost);
    raf = requestAnimationFrame(render);
  } catch (error) {
    console.error("qr loading animation:", error);
    cleanup();
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return null;
  }

  return {
    setProgress(value: number) {
      progress = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
    },
    destroy() {
      destroyed = true;
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      cleanup();
    },
  };
};
