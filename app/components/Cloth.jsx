"use client";

import { useEffect, useRef } from "react";

// A woven band in the Handwork "cloth" style: plain-weave stitches over a solid
// color, with an edge that frays out into the page. The band's own element keeps
// a solid background, so the section reads the same when scripts are off; this
// canvas only adds the threads and the frayed edges past the band.
//
// With `interactive`, the weave shimmers slowly and lifts where the pointer
// passes. Motion stops while the band is offscreen or the tab is hidden, and
// never starts for visitors who prefer reduced motion.

function rng(seed) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function stitch(ctx, x, y, s, across, stretch = 1) {
  const long = Math.min(s * 0.78 * stretch, s * 1.6), thin = s * 0.3;
  if (across) ctx.fillRect(x + (s - long) / 2, y + (s - thin) / 2, long, thin);
  else ctx.fillRect(x + (s - thin) / 2, y + (s - long) / 2, thin, long);
}

// The worn edge: solid cloth near the band, loose stitches further out.
function frayCells(ctx, { x0, y0, width, height, s, color, light, rand, down, wave = 0 }) {
  const cols = Math.ceil(width / s), rows = Math.ceil(height / s);
  const a = rand() * 6, b = rand() * 6;
  // `wave` swells the worn edge into a long, slow curve across the band.
  const wear = Array.from({ length: cols }, (_, c) => wave * Math.sin((c / cols) * Math.PI * 2.2 + a) + 0.16 * Math.sin(c / 9 + a) + 0.1 * Math.sin(c / 3.7 + b) + 0.12 * (rand() - 0.5));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = (r + 0.5) / rows + wear[c];
      const keep = 1 - Math.min(1, Math.max(0, (t - 0.02) / 0.85)) ** 0.55;
      const x = x0 + c * s, y = down ? y0 + r * s : y0 + height - (r + 1) * s;
      const across = (Math.round(y / s) + c) % 2 === 0;
      if (keep > 0.93 && rand() < 0.97) {
        ctx.fillStyle = color; ctx.fillRect(x, y, s + 0.5, s + 0.5);
        if (light && rand() < 0.5 + (keep - 0.93) * -4) { ctx.fillStyle = light; stitch(ctx, x, y, s, across); }
      } else if (rand() < keep * keep * 0.7) {
        ctx.fillStyle = rand() < 0.08 && light ? light : color; stitch(ctx, x, y, s, across);
      }
    }
  }
}

export default function Cloth({
  color = "#2563ff",
  thread = "#6f97ff",
  glow = "#ffffff",
  size = 16,
  fray = "bottom",
  frayHeight = 120,
  density = 0.5,
  from = 0.35,
  seed = 7,
  wave = 0,
  interactive = false,
  className = "",
}) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return undefined;
    const ctx = canvas.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const top = fray === "top" || fray === "both" ? frayHeight : 0;
    const bottom = fray === "bottom" || fray === "both" ? frayHeight : 0;

    let W = 0, H = 0, dpr = 1, cells = [], edge = null, frame = 0, visible = false, last = 0;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, energy: 0, inside: false };

    function layout() {
      const box = canvas.getBoundingClientRect();
      W = box.width; H = box.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      const rand = rng(seed);
      const s = size, bandTop = top, bandHeight = H - top - bottom;
      const cols = Math.ceil(W / s), rows = Math.ceil(bandHeight / s);
      cells = [];
      for (let r = 0; r < rows; r++) {
        const t = (r + 0.5) / rows;
        const d = Math.max(0, (t - from) / (1 - from));
        for (let c = 0; c < cols; c++) {
          const n = rand();
          // Every cell gets a chance to catch the light; the lower band is denser.
          const base = n < d * d * density * 3 ? 0.16 + 0.5 * rand() * d : 0;
          cells.push({ x: c * s, y: bandTop + r * s, across: (r + c) % 2 === 0, base, phase: rand() * Math.PI * 2 });
        }
      }
      // The frayed edges never move, so they are drawn once and reused.
      edge = document.createElement("canvas");
      edge.width = canvas.width; edge.height = canvas.height;
      const e = edge.getContext("2d");
      e.scale(dpr, dpr);
      if (top) frayCells(e, { x0: 0, y0: 0, width: W, height: top, s, color, light: thread, rand, down: false, wave });
      if (bottom) frayCells(e, { x0: 0, y0: H - bottom, width: W, height: bottom, s, color, light: thread, rand, down: true, wave });
    }

    function draw(time) {
      const t = time * 0.001;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (edge && edge.width && edge.height) ctx.drawImage(edge, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = size, R = 130 + 70 * pointer.energy, R2 = R * R;
      const moving = interactive && !reduce.matches;
      for (const cell of cells) {
        let a = cell.base;
        if (moving) {
          // A slow swell moves across the cloth, like light over fabric.
          const swell = Math.sin(cell.x * 0.006 + cell.y * 0.004 - t * 0.55) * 0.5 + 0.5;
          a *= 0.6 + 0.4 * swell;
        }
        let lift = 0;
        if (moving && pointer.inside) {
          const dx = cell.x + s / 2 - pointer.x, dy = cell.y + s / 2 - pointer.y, d2 = dx * dx + dy * dy;
          if (d2 < R2) lift = (1 - Math.sqrt(d2) / R) ** 2;
        }
        if (a < 0.03 && lift < 0.04) continue;
        if (lift > 0.04) {
          ctx.globalAlpha = Math.min(1, 0.12 + lift * 0.8);
          ctx.fillStyle = lift > 0.6 ? glow : thread;
          stitch(ctx, cell.x, cell.y, s, cell.across, 1 + lift * 0.25);
          // Where the pointer pulls hardest, the crossing thread shows too.
          if (lift > 0.6) { ctx.globalAlpha = (lift - 0.6) * 1.1; stitch(ctx, cell.x, cell.y, s, !cell.across, 0.7); }
        } else {
          ctx.globalAlpha = Math.min(1, a);
          ctx.fillStyle = thread;
          stitch(ctx, cell.x, cell.y, s, cell.across);
        }
      }
      ctx.globalAlpha = 1;
    }

    function tick(time) {
      frame = 0;
      const dt = Math.min(64, time - (last || time)); last = time;
      const k = 1 - Math.exp(-dt / 70);
      pointer.x += (pointer.tx - pointer.x) * k; pointer.y += (pointer.ty - pointer.y) * k;
      pointer.energy *= Math.exp(-dt / 600);
      draw(time);
      if (visible && !document.hidden && interactive && !reduce.matches) frame = requestAnimationFrame(tick);
    }
    const start = () => { if (!frame) { last = 0; frame = requestAnimationFrame(tick); } };

    function onMove(event) {
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left, y = event.clientY - box.top;
      if (!pointer.inside) { pointer.x = x; pointer.y = y; }
      const speed = Math.hypot(x - pointer.tx, y - pointer.ty);
      pointer.energy = Math.min(1, pointer.energy + speed / 260);
      pointer.tx = x; pointer.ty = y; pointer.inside = true;
    }
    function onLeave() { pointer.inside = false; }

    layout();
    draw(0);

    const resize = new ResizeObserver(() => { layout(); draw(performance.now()); });
    resize.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); });
    seen.observe(canvas);
    const onVisibility = () => { if (!document.hidden && visible) start(); };
    document.addEventListener("visibilitychange", onVisibility);
    const onMotion = () => { if (reduce.matches) draw(0); else start(); };
    reduce.addEventListener("change", onMotion);
    if (interactive) {
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
    }
    canvas.dataset.ready = "";

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect(); seen.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", onMotion);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [color, thread, glow, size, fray, frayHeight, density, from, seed, wave, interactive]);

  return (
    <canvas
      ref={ref}
      className={`cloth ${className}`}
      data-fray={fray}
      style={{ "--fray": `${frayHeight}px` }}
      aria-hidden="true"
    />
  );
}
