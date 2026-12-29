import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ShowcaseBeat } from '../../data/portfolio';
import { useSceneStore } from '../../store/useSceneStore';

gsap.registerPlugin(ScrollTrigger);

interface ScrollFrameCanvasProps {
  frameCount?: number;
  framePathTemplate?: string;
  beats: ShowcaseBeat[];
  eyebrow: string;
  title: string;
  subtitle: string;
  prefersReducedMotion: boolean;
}

function padFrameIndex(index: number): string {
  return String(index).padStart(3, '0');
}

function resolveFrameUrl(template: string, index: number): string {
  return template.replace('{index}', padFrameIndex(index));
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
) {
  const imgRatio = img.naturalWidth / Math.max(img.naturalHeight, 1);
  const canvasRatio = width / Math.max(height, 1);
  let drawW = width;
  let drawH = height;
  let offsetX = 0;
  let offsetY = 0;

  if (canvasRatio > imgRatio) {
    drawW = width;
    drawH = width / imgRatio;
    offsetY = (height - drawH) * 0.5;
  } else {
    drawH = height;
    drawW = height * imgRatio;
    offsetX = (width - drawW) * 0.5;
  }

  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

/**
 * Projects a 3D isometric point (x, y, z) into 2D screen space.
 */
function projectIso(
  x: number,
  y: number,
  z: number,
  cx: number,
  cy: number,
  scale: number,
  yawRad: number,
): [number, number] {
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const rx = x * cosY - z * sinY;
  const rz = x * sinY + z * cosY;

  const pitch = 0.46;
  const sx = cx + (rx - rz * 0.55) * scale;
  const sy = cy + (rz * pitch - y) * scale;
  return [sx, sy];
}

function drawProceduralBlueprint(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  timeSec: number,
  isLight: boolean,
) {
  ctx.clearRect(0, 0, w, h);

  // 1. Studio obsidian / Apple ceramic daylight backdrop
  const bg = ctx.createRadialGradient(
    w * 0.58,
    h * 0.48,
    20,
    w * 0.54,
    h * 0.5,
    Math.max(w, h) * 0.78,
  );
  if (isLight) {
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.58, '#eef2f7');
    bg.addColorStop(1, '#e5e9f0');
  } else {
    bg.addColorStop(0, '#0c1322');
    bg.addColorStop(0.55, '#07090f');
    bg.addColorStop(1, '#050608');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const isCompact = w < 768;
  const cx = isCompact ? w * 0.5 : w * 0.6;
  const cy = isCompact ? h * 0.46 : h * 0.53;
  const unit = Math.min(w, h) * (isCompact ? 0.056 : 0.068);
  const yaw = -0.35 + progress * 0.48;

  const accentHex = isLight ? '#0284c7' : '#38bdf8';
  const accentRgb = isLight ? '2, 132, 199' : '56, 189, 248';
  const frameStrokePrimary = isLight
    ? 'rgba(15, 23, 42, 0.58)'
    : 'rgba(245, 245, 247, 0.42)';
  const frameStrokeSecondary = isLight
    ? 'rgba(15, 23, 42, 0.36)'
    : 'rgba(245, 245, 247, 0.32)';
  const cabinStroke = isLight
    ? 'rgba(79, 70, 229, 0.52)'
    : 'rgba(129, 140, 248, 0.42)';

  // 2. Subtle isometric highway coordinate grid
  ctx.save();
  ctx.strokeStyle = isLight
    ? 'rgba(15, 23, 42, 0.07)'
    : 'rgba(148, 163, 184, 0.07)';
  ctx.lineWidth = 1;
  for (let gx = -8; gx <= 8; gx += 2) {
    const [x1, y1] = projectIso(gx, -0.85, -10, cx, cy, unit, yaw);
    const [x2, y2] = projectIso(gx, -0.85, 10, cx, cy, unit, yaw);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  for (let gz = -10; gz <= 10; gz += 2) {
    const [x1, y1] = projectIso(-8, -0.85, gz, cx, cy, unit, yaw);
    const [x2, y2] = projectIso(8, -0.85, gz, cx, cy, unit, yaw);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();

  // Vehicle travel offset along Z
  const carZ = (progress - 0.5) * 2.2;

  // 3. Segmented V2I Conductive Road Rail (5 discrete 12m segments)
  const railX = 2.45;
  for (let seg = -2; seg <= 2; seg++) {
    const segZStart = seg * 2.3 - 1.05;
    const segZEnd = seg * 2.3 + 1.05;
    const segCenter = (segZStart + segZEnd) * 0.5;
    const distToCar = Math.abs(segCenter - carZ);
    const isEnergized = distToCar < 1.75 && progress > 0.14;

    const [ax, ay] = projectIso(railX - 0.18, -0.82, segZStart, cx, cy, unit, yaw);
    const [bx, by] = projectIso(railX + 0.18, -0.82, segZStart, cx, cy, unit, yaw);
    const [cxp, cyp] = projectIso(railX + 0.18, -0.82, segZEnd, cx, cy, unit, yaw);
    const [dxp, dyp] = projectIso(railX - 0.18, -0.82, segZEnd, cx, cy, unit, yaw);

    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.lineTo(cxp, cyp);
    ctx.lineTo(dxp, dyp);
    ctx.closePath();

    if (isEnergized) {
      ctx.fillStyle = `rgba(${accentRgb}, 0.24)`;
      ctx.strokeStyle = `rgba(${accentRgb}, 0.95)`;
      ctx.lineWidth = 2;
    } else {
      ctx.fillStyle = isLight
        ? 'rgba(148, 163, 184, 0.2)'
        : 'rgba(30, 41, 59, 0.35)';
      ctx.strokeStyle = isLight
        ? 'rgba(15, 23, 42, 0.18)'
        : 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1;
    }
    ctx.fill();
    ctx.stroke();

    // V2I status beacon node
    const [nx, ny] = projectIso(railX + 0.36, -0.78, segCenter, cx, cy, unit, yaw);
    ctx.beginPath();
    ctx.arc(nx, ny, isEnergized ? 3.5 : 2, 0, Math.PI * 2);
    ctx.fillStyle = isEnergized
      ? accentHex
      : isLight
        ? 'rgba(15, 23, 42, 0.3)'
        : 'rgba(148, 163, 184, 0.35)';
    ctx.fill();
  }

  // 4. Exploded Autonomous EV Wireframe Silhouette
  const explodeLift =
    progress > 0.38 ? Math.sin(Math.min(1, (progress - 0.38) / 0.45) * Math.PI) * 0.45 : 0;

  const drawBoxWireframe = (
    minX: number,
    maxX: number,
    minY: number,
    maxY: number,
    minZ: number,
    maxZ: number,
    stroke: string,
    fill?: string,
  ) => {
    const pts = [
      projectIso(minX, minY, minZ, cx, cy, unit, yaw),
      projectIso(maxX, minY, minZ, cx, cy, unit, yaw),
      projectIso(maxX, minY, maxZ, cx, cy, unit, yaw),
      projectIso(minX, minY, maxZ, cx, cy, unit, yaw),
      projectIso(minX, maxY, minZ, cx, cy, unit, yaw),
      projectIso(maxX, maxY, minZ, cx, cy, unit, yaw),
      projectIso(maxX, maxY, maxZ, cx, cy, unit, yaw),
      projectIso(minX, maxY, maxZ, cx, cy, unit, yaw),
    ];

    if (fill) {
      ctx.beginPath();
      ctx.moveTo(pts[4][0], pts[4][1]);
      ctx.lineTo(pts[5][0], pts[5][1]);
      ctx.lineTo(pts[6][0], pts[6][1]);
      ctx.lineTo(pts[7][0], pts[7][1]);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }

    const edges: [number, number][] = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ];

    ctx.strokeStyle = stroke;
    ctx.beginPath();
    for (const [i, j] of edges) {
      ctx.moveTo(pts[i][0], pts[i][1]);
      ctx.lineTo(pts[j][0], pts[j][1]);
    }
    ctx.stroke();
  };

  // Lower battery skateboard chassis
  ctx.lineWidth = 1.4;
  drawBoxWireframe(
    -1.05,
    1.05,
    -0.65,
    -0.32,
    carZ - 2.15,
    carZ + 2.15,
    frameStrokePrimary,
    `rgba(${accentRgb}, 0.08)`,
  );

  // Battery thermal cells inside chassis (illuminated during MPC phase)
  const cellGlow = progress > 0.62 ? 0.65 : 0.22;
  for (let row = -1; row <= 1; row++) {
    drawBoxWireframe(
      -0.68,
      0.68,
      -0.55,
      -0.38,
      carZ + row * 0.95 - 0.34,
      carZ + row * 0.95 + 0.34,
      `rgba(${accentRgb}, ${cellGlow})`,
    );
  }

  // Upper EV aerodynamic body shell (lifts subtly in exploded view)
  ctx.lineWidth = 1.2;
  drawBoxWireframe(
    -1.02,
    1.02,
    -0.24 + explodeLift,
    0.45 + explodeLift,
    carZ - 2.05,
    carZ + 2.05,
    frameStrokeSecondary,
  );
  drawBoxWireframe(
    -0.84,
    0.84,
    0.45 + explodeLift,
    0.96 + explodeLift,
    carZ - 1.05,
    carZ + 0.85,
    cabinStroke,
  );

  // 5. Side-Extending Conductive Pantograph Deployment
  const deployT = Math.max(0, Math.min(1, (progress - 0.06) / 0.28));
  const armReach = deployT * (railX - 1.05);
  const armContactY = THREE_LERP(-0.48, -0.78, deployT);

  const [mountX, mountY] = projectIso(1.05, -0.48, carZ + 0.15, cx, cy, unit, yaw);
  const [jointX, jointY] = projectIso(
    1.05 + armReach * 0.55,
    -0.52,
    carZ + 0.15,
    cx,
    cy,
    unit,
    yaw,
  );
  const [shoeX, shoeY] = projectIso(
    1.05 + armReach,
    armContactY,
    carZ + 0.15,
    cx,
    cy,
    unit,
    yaw,
  );

  // Pantograph structural linkage
  ctx.lineWidth = 3;
  ctx.strokeStyle = deployT > 0.85 ? accentHex : frameStrokePrimary;
  ctx.beginPath();
  ctx.moveTo(mountX, mountY);
  ctx.lineTo(jointX, jointY);
  ctx.lineTo(shoeX, shoeY);
  ctx.stroke();

  // Pantograph contact shoe & energy pulse rings
  ctx.beginPath();
  ctx.arc(shoeX, shoeY, 5, 0, Math.PI * 2);
  ctx.fillStyle = deployT > 0.85 ? accentHex : '#64748b';
  ctx.fill();

  if (deployT > 0.85) {
    const pulse = (timeSec * 1.4) % 1;
    ctx.beginPath();
    ctx.arc(shoeX, shoeY, 6 + pulse * 18, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${accentRgb}, ${(1 - pulse) * 0.6})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // 6. Subtle Live Telemetry Overlay Strip (bottom right)
  const contactRatio = (96.1 + Math.min(1, progress * 1.4) * 1.54).toFixed(2);
  const powerKw = progress < 0.14 ? '000' : Math.round(142 + Math.sin(progress * 8) * 28 + 18).toString();
  const coilTemp = (41.2 + Math.min(1, progress * 1.15) * 21.2).toFixed(1);

  ctx.save();
  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.72)' : 'rgba(134, 134, 139, 0.85)';
  const hudX = isCompact ? 20 : w - 340;
  const hudY = isCompact ? h - 84 : h - 42;
  ctx.fillText(
    `CONTACT ${contactRatio}%  |  TRANSFER ${powerKw} kW  |  COIL ${coilTemp}°C`,
    hudX,
    hudY,
  );

  // Thin telemetry timeline bar
  ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(hudX, hudY + 10, isCompact ? w - 40 : 300, 2);
  ctx.fillStyle = accentHex;
  ctx.fillRect(hudX, hudY + 10, (isCompact ? w - 40 : 300) * progress, 2);
  ctx.restore();
}

function THREE_LERP(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function ScrollFrameCanvas({
  frameCount = 90,
  framePathTemplate = '/frames/frame_{index}.webp',
  beats,
  eyebrow,
  title,
  subtitle,
  prefersReducedMotion,
}: ScrollFrameCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const [useProcedural, setUseProcedural] = useState(false);
  const [displayProgress, setDisplayProgress] = useState(0);

  // Probe frame 1; fall back seamlessly to procedural 2D Canvas blueprint when /frames/ is empty
  useEffect(() => {
    let cancelled = false;
    const firstUrl = resolveFrameUrl(framePathTemplate, 1);

    fetch(firstUrl, { method: 'HEAD' })
      .then((res) => {
        const contentType = res.headers.get('content-type') ?? '';
        if (!res.ok || !contentType.startsWith('image/')) {
          if (!cancelled) setUseProcedural(true);
          return;
        }

        const firstImg = new Image();
        firstImg.src = firstUrl;
        firstImg.onload = () => {
          if (cancelled) return;
          framesRef.current[0] = firstImg;
          setUseProcedural(false);

          for (let i = 2; i <= frameCount; i++) {
            const img = new Image();
            img.src = resolveFrameUrl(framePathTemplate, i);
            img.onload = () => {
              framesRef.current[i - 1] = img;
            };
          }
        };
        firstImg.onerror = () => {
          if (!cancelled) setUseProcedural(true);
        };
      })
      .catch(() => {
        if (!cancelled) setUseProcedural(true);
      });

    return () => {
      cancelled = true;
    };
  }, [frameCount, framePathTemplate]);

  // Bind ScrollTrigger strictly to the 320vh section wrapper
  useEffect(() => {
    if (!wrapperRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: wrapperRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: prefersReducedMotion ? false : true,
      onUpdate: (self) => {
        progressRef.current = self.progress;
        setDisplayProgress(self.progress);
      },
    });

    return () => {
      trigger.kill();
    };
  }, [prefersReducedMotion]);

  // Render loop handling DPR resize + image sequence / procedural blueprint
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const render = (now: number) => {
      if (!document.hidden) {
        const rect = canvas.getBoundingClientRect();
        const progress = progressRef.current;

        if (!useProcedural) {
          const idx = Math.min(
            frameCount - 1,
            Math.max(0, Math.round(progress * (frameCount - 1))),
          );
          const frame = framesRef.current[idx] ?? framesRef.current[0];
          if (frame && frame.complete && frame.naturalWidth > 0) {
            drawCoverImage(ctx, frame, rect.width, rect.height);
          }
        } else {
          drawProceduralBlueprint(
            ctx,
            rect.width,
            rect.height,
            progress,
            (now - startTime) * 0.001,
            useSceneStore.getState().theme === 'light',
          );
        }
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [frameCount, useProcedural]);

  return (
    <div ref={wrapperRef} className="relative h-[320vh] w-full">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Full-bleed Canvas Stage */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full block"
          aria-label="Dynamic Conductive Charging Framework interactive sequence"
        />

        {/* Top-left editorial header */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-6 py-24 md:px-12">
          <div className="max-w-xl">
            <p className="font-mono-tech text-xs tracking-[0.2em] text-[var(--accent)] uppercase">
              {eyebrow}
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              {title}
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {subtitle}
            </p>
          </div>

          {/* Synchronized Apple Kinetic Callouts */}
          <div className="relative min-h-[170px] max-w-md">
            {beats.map((beat) => {
              const [start, end] = beat.range;
              const mid = (start + end) * 0.5;
              const half = (end - start) * 0.5;
              const dist = Math.abs(displayProgress - mid);
              const rawOpacity =
                dist < half
                  ? Math.min(1, (1 - dist / half) * 1.85)
                  : 0;
              const translateY =
                displayProgress < mid
                  ? (1 - rawOpacity) * 18
                  : (1 - rawOpacity) * -14;

              return (
                <div
                  key={beat.id}
                  style={{
                    opacity: rawOpacity,
                    transform: `translate3d(0, ${translateY}px, 0)`,
                  }}
                  className="glass-surface absolute bottom-0 left-0 w-full rounded-2xl p-5 transition-none"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--accent)]">
                      {beat.tag}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                      {beat.metric}
                    </span>
                  </div>
                  <h3 className="font-display mt-2 text-lg font-semibold text-[var(--text-primary)] sm:text-xl">
                    {beat.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {beat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Slim vertical scroll-progress indicator on right edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-3 md:flex"
        >
          <span className="font-mono-tech text-[10px] tracking-widest text-[var(--text-muted)]">
            {String(Math.round(displayProgress * 100)).padStart(2, '0')}%
          </span>
          <div className="relative h-36 w-[2px] overflow-hidden rounded-full bg-[var(--glass-border)]">
            <div
              className="absolute top-0 left-0 w-full rounded-full bg-[var(--accent)]"
              style={{ height: `${Math.max(4, displayProgress * 100)}%` }}
            />
          </div>
          <span className="font-mono-tech text-[10px] tracking-widest text-[var(--text-muted)]">
            DCCF
          </span>
        </div>
      </div>
    </div>
  );
}
