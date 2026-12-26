import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type ChangeEvent,
} from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Pause, RotateCcw, Upload, Film } from 'lucide-react';
import LuxuryButton, { GoldDivider } from '../LuxuryButton';

interface BinaryVideoScreenProps {
  onNext: () => void;
}

// Upright, fast-loading derivative of the attached original reference video
// (/assets/aistudio/video_20261202_001432_9ac1a703.mp4 — encoded physically 90° CW with no rotate tag)
const DEFAULT_VIDEO_SRC = '/assets/aistudio/sakshi_binary_source.mp4';
const FALLBACK_RAW_VIDEO_SRC = '/assets/aistudio/video_20261202_001432_9ac1a703.mp4';

const TARGET_FPS = 30;
const FRAME_INTERVAL_MS = 1000 / TARGET_FPS;
const SHADE_STEPS = 28;
const BG_R = 8;
const BG_G = 6;
const BG_B = 9;
const MONO_FONT = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

// Type helper for requestVideoFrameCallback (not in all TS DOM libs)
type VideoWithRVFC = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: () => void) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

interface GlyphAtlas {
  canvas: HTMLCanvasElement;
  cellPxW: number;
  cellPxH: number;
  dpr: number;
  key: string;
}

interface ProcessingBuffers {
  size: number;
  lum: Float32Array;
  sorted: Float32Array;
  norm: Float32Array;
  blurTmp: Float32Array;
  local: Float32Array;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Compute per-cell color and opacity for strictly '0' or '1' glyphs.
 * Palette:
 * - Obsidian background: #080609
 * - Soft Ivory main digits: #F8F0E3
 * - Champagne Gold highlight digits: #D8B779
 */
function shadeForLevel(
  bit: 0 | 1,
  level: number
): { r: number; g: number; b: number; alpha: number; glow: number } {
  const t = clamp(level / (SHADE_STEPS - 1), 0, 1);

  if (t < 0.06) {
    return {
      r: 115,
      g: 102,
      b: 94,
      alpha: 0.06 + t * 0.72,
      glow: 0,
    };
  }

  if (t < 0.68) {
    const u = (t - 0.06) / 0.62;
    if (bit === 0) {
      return {
        r: Math.round(176 + (236 - 176) * u),
        g: Math.round(164 + (226 - 164) * u),
        b: Math.round(152 + (210 - 152) * u),
        alpha: 0.14 + u * 0.56,
        glow: 0,
      };
    }
    return {
      r: 248,
      g: 240,
      b: 227,
      alpha: 0.26 + u * 0.72,
      glow: u > 0.78 ? (u - 0.78) * 0.8 : 0,
    };
  }

  const u = (t - 0.68) / 0.32;
  const mix = 0.34 + 0.66 * u;
  const r = Math.round(248 + (216 - 248) * mix);
  const g = Math.round(240 + (183 - 240) * mix);
  const b = Math.round(227 + (121 - 227) * mix);
  const baseAlpha = 0.9 + u * 0.1;

  return {
    r,
    g,
    b,
    alpha: bit === 0 ? baseAlpha * 0.82 : baseAlpha,
    glow: bit === 1 ? 0.28 + u * 0.58 : 0.14 * u,
  };
}

/**
 * Pre-render crisp anti-aliased '0' and '1' glyphs across all SHADE_STEPS
 * luminance levels into a single offscreen sprite atlas.
 * Blitting cells via drawImage renders 15,000+ crisp glyphs at 30+ FPS.
 */
function buildGlyphAtlas(
  cellPxW: number,
  cellPxH: number,
  dpr: number
): GlyphAtlas {
  const key = `${cellPxW}x${cellPxH}@${dpr}`;
  const atlas = document.createElement('canvas');
  atlas.width = cellPxW * 2;
  atlas.height = cellPxH * SHADE_STEPS;

  const ctx = atlas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, atlas.width, atlas.height);
    const fontSize = Math.max(6, Math.round(cellPxH * 0.96));
    ctx.font = `700 ${fontSize}px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let lvl = 0; lvl < SHADE_STEPS; lvl++) {
      const cy = lvl * cellPxH + cellPxH * 0.52;

      for (let bit = 0 as 0 | 1; bit <= 1; bit = (bit + 1) as 0 | 1) {
        const cx = bit * cellPxW + cellPxW * 0.5;
        const { r, g, b, alpha, glow } = shadeForLevel(bit, lvl);
        const char = bit === 0 ? '0' : '1';

        ctx.save();
        if (glow > 0.02) {
          ctx.shadowColor = `rgba(216, 183, 121, ${(glow * 0.52).toFixed(3)})`;
          ctx.shadowBlur = Math.max(1.5, cellPxH * 0.26);
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.fillText(char, cx, cy);
        ctx.restore();
      }
    }
  }

  return { canvas: atlas, cellPxW, cellPxH, dpr, key };
}

function getBuffers(
  ref: { current: ProcessingBuffers | null },
  size: number
): ProcessingBuffers {
  if (!ref.current || ref.current.size !== size) {
    ref.current = {
      size,
      lum: new Float32Array(size),
      sorted: new Float32Array(size),
      norm: new Float32Array(size),
      blurTmp: new Float32Array(size),
      local: new Float32Array(size),
    };
  }
  return ref.current;
}

export default function BinaryVideoScreen({ onNext }: BinaryVideoScreenProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const atlasRef = useRef<GlyphAtlas | null>(null);
  const buffersRef = useRef<ProcessingBuffers | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const rafRef = useRef<number>(0);
  const rvfcRef = useRef<number>(0);
  const lastDrawRef = useRef<number>(0);
  const objectUrlRef = useRef<string | null>(null);
  const triedFallbackRef = useRef<boolean>(false);
  const rotateQuarterTurnsRef = useRef<number>(0);

  const [videoSrc, setVideoSrc] = useState<string>(DEFAULT_VIDEO_SRC);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading');
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window === 'undefined' ? 1280 : window.innerWidth
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Responsive viewport tracking for smooth desktop/tablet/mobile density adaptation
  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Revoke any user-selected object URL on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  const isMobile = viewportWidth < 640;

  /**
   * High-definition adaptive binary portrait renderer.
   * Uses strictly literal '0' and '1' characters with:
   * - Rec. 709 luminance + gentle warm portrait separation
   * - Subtle studio vignette so background walls recede behind Sakshi's face
   * - Stabilized percentile contrast normalization (zero flicker)
   * - Separable box-blur local adaptive thresholding
   * - Unsharp mask + gentle Sobel edge emphasis for eyes, lips, nose, dimple & hair
   */
  const drawBinaryFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;

    const rawW = video.videoWidth || 960;
    const rawH = video.videoHeight || 540;
    const quarterTurns = rotateQuarterTurnsRef.current;
    const isRotated = quarterTurns % 2 === 1;
    const vw = isRotated ? rawH : rawW;
    const vh = isRotated ? rawW : rawH;
    const aspect = vw / vh;

    const parentW = canvas.parentElement?.clientWidth || window.innerWidth - 36;
    const maxW = Math.min(parentW, isMobile ? 600 : 1040);
    const maxH = isMobile ? Math.max(240, window.innerHeight * 0.56) : Math.max(360, window.innerHeight * 0.62);

    let displayW = Math.max(240, Math.floor(maxW));
    let displayH = Math.floor(displayW / aspect);
    if (displayH > maxH) {
      displayH = Math.floor(maxH);
      displayW = Math.floor(displayH * aspect);
    }

    // Choose high-density pure 0/1 character grid preserving exact source aspect ratio
    // Cell geometry 3:4 (width : height) matches bold monospace glyph proportions
    const targetCols = isMobile
      ? aspect >= 1 ? 104 : 74
      : aspect >= 1
        ? viewportWidth >= 1120 ? 186 : 162
        : 108;

    const cols = Math.max(64, targetCols);
    const approxCellW = displayW / cols;
    const cellAspect = 0.74; // glyph advance width / line height
    const cellW = Math.max(3, approxCellW);
    const cellH = cellW / cellAspect;
    const rows = Math.max(32, Math.round(cols * (cellW / cellH) / aspect));

    // Snap logical canvas dimensions exactly to the grid so glyphs align razor-sharp
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cellPxW = Math.max(4, Math.round(cellW * dpr));
    const cellPxH = Math.max(5, Math.round(cellH * dpr));
    const pixelW = cols * cellPxW;
    const pixelH = rows * cellPxH;
    const cssW = Math.round(pixelW / dpr);
    const cssH = Math.round(pixelH / dpr);

    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW;
      canvas.height = pixelH;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
    }

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // Build or reuse pre-rendered '0' / '1' glyph sprite atlas
    const atlasKey = `${cellPxW}x${cellPxH}@${dpr}`;
    if (!atlasRef.current || atlasRef.current.key !== atlasKey) {
      atlasRef.current = buildGlyphAtlas(cellPxW, cellPxH, dpr);
    }
    const atlas = atlasRef.current;

    // Sample video frame onto reused compact offscreen canvas
    if (!offscreenRef.current) {
      offscreenRef.current = document.createElement('canvas');
    }
    const offscreen = offscreenRef.current;
    if (offscreen.width !== cols || offscreen.height !== rows) {
      offscreen.width = cols;
      offscreen.height = rows;
    }

    const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
    if (!offCtx) return;

    offCtx.save();
    offCtx.setTransform(1, 0, 0, 1, 0, 0);
    if (isRotated) {
      // Fallback rotation if raw sideways source video is ever loaded directly
      offCtx.translate(0, rows);
      offCtx.rotate(-Math.PI / 2);
      offCtx.drawImage(video, 0, 0, rows, cols);
    } else {
      offCtx.drawImage(video, 0, 0, cols, rows);
    }
    offCtx.restore();

    let pixels: Uint8ClampedArray;
    try {
      pixels = offCtx.getImageData(0, 0, cols, rows).data;
    } catch {
      setStatus('missing');
      return;
    }

    const n = cols * rows;
    const { lum, sorted, norm, blurTmp, local } = getBuffers(buffersRef, n);

    // 1. Rec. 709 luminance + warm portrait separation + gentle vignette
    const invRows = 1 / Math.max(1, rows - 1);
    const invCols = 1 / Math.max(1, cols - 1);
    for (let r = 0; r < rows; r++) {
      const ny = r * invRows * 2 - 1;
      const dy = (ny + 0.04) * 0.78;
      const dy2 = dy * dy;
      const rowOff = r * cols;

      for (let c = 0; c < cols; c++) {
        const i = rowOff + c;
        const p = i * 4;
        const R = pixels[p];
        const G = pixels[p + 1];
        const B = pixels[p + 2];

        let y = 0.2126 * R + 0.7152 * G + 0.0722 * B;

        // Warm skin/lips (R > B) emerge clearly while cool teal wall recedes softly
        const maxGB = G > B ? G : B;
        const cool = maxGB > R ? (maxGB - R) / 255 : 0;
        const warm = R > B ? (R - B) / 255 : 0;
        const coolFactor = cool * 2.4 < 1 ? cool * 2.4 : 1;
        y = y * (1 - 0.54 * coolFactor) + warm * 40;

        // Gentle studio vignette keeps full silhouette while spotlighting Sakshi's expression
        const nx = c * invCols * 2 - 1;
        const dx = (nx - 0.04) * 0.92;
        const dist2 = dx * dx + dy2;
        const vigT = clamp((dist2 - 0.16) / 1.15, 0, 1);
        y *= 1 - 0.4 * vigT;

        const clamped = y < 0 ? 0 : y > 255 ? 255 : y;
        lum[i] = clamped;
        sorted[i] = clamped;
      }
    }

    // 2. Stabilized percentile contrast normalization (blended to avoid brightness pumping)
    sorted.sort();
    const p3 = sorted[Math.floor(n * 0.03)];
    const p99 = sorted[Math.floor(n * 0.99)];
    const lo = 0.45 * p3 + 0.55 * 8;
    const hi = 0.45 * p99 + 0.55 * 205;
    const invSpan = 255 / Math.max(48, hi - lo);
    for (let i = 0; i < n; i++) {
      norm[i] = clamp((lum[i] - lo) * invSpan, 0, 255);
    }

    // 3. Fast separable box blur for local adaptive threshold
    const rad = Math.max(2, Math.min(6, Math.floor(cols / 34)));
    for (let r = 0; r < rows; r++) {
      const off = r * cols;
      let acc = 0;
      let cnt = 0;
      const initEnd = Math.min(rad, cols);
      for (let c = 0; c < initEnd; c++) {
        acc += norm[off + c];
        cnt++;
      }
      for (let c = 0; c < cols; c++) {
        if (c + rad < cols) {
          acc += norm[off + c + rad];
          cnt++;
        }
        if (c - rad - 1 >= 0) {
          acc -= norm[off + c - rad - 1];
          cnt--;
        }
        blurTmp[off + c] = acc / cnt;
      }
    }

    for (let c = 0; c < cols; c++) {
      let acc = 0;
      let cnt = 0;
      const initEnd = Math.min(rad, rows);
      for (let r = 0; r < initEnd; r++) {
        acc += blurTmp[r * cols + c];
        cnt++;
      }
      for (let r = 0; r < rows; r++) {
        if (r + rad < rows) {
          acc += blurTmp[(r + rad) * cols + c];
          cnt++;
        }
        if (r - rad - 1 >= 0) {
          acc -= blurTmp[(r - rad - 1) * cols + c];
          cnt--;
        }
        local[r * cols + c] = acc / cnt;
      }
    }

    // 4. Deep obsidian fill (#080609)
    ctx.fillStyle = `rgb(${BG_R}, ${BG_G}, ${BG_B})`;
    ctx.fillRect(0, 0, pixelW, pixelH);

    // 5. Edge-aware unsharp enhancement + strictly '0' / '1' glyph blitting
    const maxStep = SHADE_STEPS - 1;
    const atlasCanvas = atlas.canvas;
    for (let r = 0; r < rows; r++) {
      const r0 = r > 0 ? r - 1 : 0;
      const r1 = r < rows - 1 ? r + 1 : rows - 1;
      const dy = r * cellPxH;
      const rowOff = r * cols;
      const r0Off = r0 * cols;
      const r1Off = r1 * cols;

      for (let c = 0; c < cols; c++) {
        const i = rowOff + c;
        const v = norm[i];
        const loc = local[i];
        const c0 = c > 0 ? c - 1 : 0;
        const c1 = c < cols - 1 ? c + 1 : cols - 1;

        const tl = norm[r0Off + c0];
        const tc = norm[r0Off + c];
        const tr = norm[r0Off + c1];
        const ml = norm[rowOff + c0];
        const mr = norm[rowOff + c1];
        const bl = norm[r1Off + c0];
        const bc = norm[r1Off + c];
        const br = norm[r1Off + c1];

        const gx = -tl - 2 * ml - bl + tr + 2 * mr + br;
        const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
        const edge = Math.sqrt(gx * gx + gy * gy) * 0.25;

        const detail = v - loc;
        let sharp = v + detail * 0.78;
        if (detail < -3 && edge > 14) {
          sharp -= edge * 0.24;
        } else if (detail > 4 && edge > 10) {
          sharp += edge * 0.16;
        }
        sharp = clamp(sharp, 0, 255);

        // Lifted shadow gamma preserves delicate hair strands, lips, iris, and dimple
        let t = Math.pow(sharp / 255, 0.88);
        const tSc = t * t * (3 - 2 * t);
        t = t * 0.72 + tSc * 0.28;

        const lvl = Math.min(maxStep, Math.max(0, Math.round(t * maxStep)));
        // Adaptive local + luminance anchor picks strictly '0' or '1'
        const score = detail * 0.82 + (sharp - 104) * 0.56;
        const bit = score > 0 ? 1 : 0;

        ctx.drawImage(
          atlasCanvas,
          bit * cellPxW,
          lvl * cellPxH,
          cellPxW,
          cellPxH,
          c * cellPxW,
          dy,
          cellPxW,
          cellPxH
        );
      }
    }

    if (progressBarRef.current && video.duration > 0 && Number.isFinite(video.duration)) {
      const pct = clamp(video.currentTime / video.duration, 0, 1) * 100;
      progressBarRef.current.style.width = `${pct.toFixed(1)}%`;
    }
  }, [isMobile, viewportWidth]);

  // Handle already-cached video elements that reached readyState >= 2 before effect attach
  useEffect(() => {
    const video = videoRef.current;
    if (video && video.readyState >= 2 && status === 'loading') {
      setStatus('ready');
      drawBinaryFrame();
    }
  }, [videoSrc, status, drawBinaryFrame]);

  // Lockstep video frame loop using requestVideoFrameCallback with rAF fallback
  useEffect(() => {
    if (status !== 'ready') return;

    const video = videoRef.current as VideoWithRVFC | null;
    if (!video) return;

    let active = true;

    if (isPlaying) {
      video.play().catch(() => {
        if (active) setIsPlaying(false);
      });
    } else {
      video.pause();
      drawBinaryFrame();
      return () => {
        active = false;
      };
    }

    if (typeof video.requestVideoFrameCallback === 'function') {
      const onFrame = () => {
        if (!active) return;
        drawBinaryFrame();
        rvfcRef.current = video.requestVideoFrameCallback!(onFrame);
      };
      rvfcRef.current = video.requestVideoFrameCallback(onFrame);

      return () => {
        active = false;
        if (rvfcRef.current && video.cancelVideoFrameCallback) {
          video.cancelVideoFrameCallback(rvfcRef.current);
        }
      };
    }

    const tick = (now: number) => {
      if (!active) return;
      if (now - lastDrawRef.current >= FRAME_INTERVAL_MS) {
        lastDrawRef.current = now;
        drawBinaryFrame();
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      active = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [status, isPlaying, drawBinaryFrame]);

  // Re-render current frame on viewport resize even when paused
  useEffect(() => {
    if (status === 'ready') {
      drawBinaryFrame();
    }
  }, [viewportWidth, status, drawBinaryFrame]);

  const handleTogglePlay = () => {
    if (status !== 'ready') return;
    setIsPlaying((prev) => !prev);
  };

  const handleReplayClip = () => {
    const video = videoRef.current;
    if (!video || status !== 'ready') return;
    video.currentTime = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.width = '0%';
    }
    setIsPlaying(true);
    video.play().catch(() => setIsPlaying(false));
    drawBinaryFrame();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    objectUrlRef.current = nextUrl;
    rotateQuarterTurnsRef.current = 0;
    triedFallbackRef.current = true;
    setStatus('loading');
    if (progressBarRef.current) {
      progressBarRef.current.style.width = '0%';
    }
    setVideoSrc(nextUrl);
    setIsPlaying(true);
  };

  const handleVideoError = () => {
    if (!triedFallbackRef.current && videoSrc === DEFAULT_VIDEO_SRC) {
      // Fallback to raw attached 4K source rotated upright via canvas transform
      triedFallbackRef.current = true;
      rotateQuarterTurnsRef.current = 1;
      setVideoSrc(FALLBACK_RAW_VIDEO_SRC);
      return;
    }
    setStatus('missing');
  };

  return (
    <section
      id="binary-video"
      className="relative flex min-h-screen w-full flex-col items-center justify-center px-4 py-20 sm:px-8 sm:py-24"
    >
      {/* Hidden muted reference video driving the live binary portrait */}
      <video
        id="source-video"
        ref={videoRef}
        src={videoSrc}
        muted
        autoPlay
        loop
        playsInline
        preload="auto"
        onLoadedData={() => {
          setStatus('ready');
          drawBinaryFrame();
        }}
        onSeeked={() => {
          drawBinaryFrame();
        }}
        onError={handleVideoError}
        className="hidden"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime,video/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Choose a video file for binary rendering"
      />

      <div className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.34em] text-[#D8B779]/85 sm:text-[11px]">
            Act VI
          </p>
          <h2 className="font-serif text-[clamp(2.25rem,5.2vw,3.85rem)] font-light leading-tight text-[#F8F0E3] [text-wrap:balance]">
            Written in Light &amp; Code
          </h2>
          <GoldDivider className="my-4" />
          <p className="mx-auto max-w-md text-sm font-light text-[#B9AAB0] sm:text-[15px]">
            Every frame composed exclusively from 0 and 1.
          </p>
        </motion.div>

        {/* Glass Frame Containing Pure 0/1 Binary Portrait Canvas */}
        <motion.div
          initial={{ opacity: 0, y: 22, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="glass-panel relative mt-8 w-full max-w-[1060px] overflow-hidden rounded-[22px] p-2 sm:mt-10 sm:p-3.5"
        >
          <div
            className="relative flex w-full items-center justify-center overflow-hidden rounded-[14px] bg-[#080609] shadow-[inset_0_0_50px_rgba(216,183,121,0.06)]"
            style={{
              minHeight: status === 'ready' ? undefined : 'min(52vw, 420px)',
            }}
          >
            {/* Live High-Density Pure Binary Canvas */}
            <canvas
              id="binary-canvas"
              ref={canvasRef}
              onClick={handleTogglePlay}
              role="img"
              aria-label="Animated binary portrait video of Sakshi rendered exclusively with 0 and 1 digits"
              className={`block cursor-pointer bg-[#080609] transition-opacity duration-500 ${
                status === 'ready' ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* Whisper-thin champagne progress hairline */}
            {status === 'ready' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#1a1316]/80"
              >
                <div
                  ref={progressBarRef}
                  className="h-full bg-gradient-to-r from-[#D8B779]/55 via-[#D8B779] to-[#F8F0E3] shadow-[0_0_8px_rgba(216,183,121,0.55)]"
                  style={{ width: '0%' }}
                />
              </div>
            )}

            {/* Loading state */}
            {status === 'loading' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#D8B779]/25 border-t-[#D8B779]" />
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#D8B779]/85">
                  Preparing binary portrait…
                </p>
              </div>
            )}

            {/* Graceful fallback if video fails to load */}
            {status === 'missing' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 py-10 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#D8B779]/40 bg-[#350916]/55 text-[#D8B779]">
                  <Film className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <p className="font-serif text-2xl font-light text-[#F8F0E3]">
                    Unable to Load Video
                  </p>
                  <p className="mx-auto max-w-md text-sm font-light leading-relaxed text-[#B9AAB0]">
                    Please select the original video file from your device to view the live 0/1 portrait.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-[#D8B779]/55 bg-[#350916]/75 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F8F0E3] transition-all duration-200 hover:border-[#D8B779] hover:bg-[#4e0e21] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B779]/75"
                >
                  <Upload className="h-3.5 w-3.5 text-[#D8B779]" />
                  <span>Select Video</span>
                </button>
              </div>
            )}
          </div>

          <noscript>
            <div className="p-6 text-center text-sm text-[#B9AAB0]">
              Binary video preview — please enable JavaScript to view the animated 0 and 1 display.
            </div>
          </noscript>
        </motion.div>

        {/* Playback Controls */}
        {status === 'ready' && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-7">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#D8B779]/42 bg-[#12080E]/75 px-6 py-2 text-[11px] uppercase tracking-[0.2em] text-[#D8B779] backdrop-blur-md transition-all duration-200 hover:border-[#D8B779]/85 hover:bg-[#350916]/80 hover:text-[#F8F0E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B779]"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReplayClip}
              aria-label="Replay binary video from the beginning"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#D8B779]/28 bg-[#12080E]/60 px-5 py-2 text-[11px] uppercase tracking-[0.2em] text-[#F8F0E3]/82 backdrop-blur-md transition-all duration-200 hover:border-[#D8B779]/70 hover:text-[#F8F0E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B779]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#D8B779]/85" />
              <span>Replay</span>
            </button>
          </div>
        )}

        {/* Next Button Advancing to The Final Heart Shot */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-8 sm:mt-10"
        >
          <LuxuryButton onClick={onNext} ariaLabel="Go to The Final Heart Shot">
            <span>Next</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </LuxuryButton>
        </motion.div>
      </div>
    </section>
  );
}
