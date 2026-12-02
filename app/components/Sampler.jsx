"use client";

import { useEffect, useRef } from "react";

// A word cross-stitched onto the hero cloth, like an embroidery sampler. The
// letters are sampled from Geist Serif onto a stitch grid, then sewn in from
// left to right with a needle working along the front. Stitches near the
// pointer lift off the cloth. Visitors who prefer reduced motion get the
// finished piece at once. Purely decorative: the page's h1 carries the words.

function rng(seed) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// Thread colors are [r, g, b]; the word is sewn in once it first scrolls into view.
export default function Sampler({ text = "handwork", className = "", thread = [37, 99, 255], lifted = [18, 18, 18], needle: needleColor = "#121212" }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0, H = 0, cell = 10, dpr = 1, stitches = [], frame = 0, start = 0, visible = false, alive = true, started = false;
    const pointer = { x: -999, y: -999, inside: false };

    function layout() {
      W = canvas.parentElement.getBoundingClientRect().width;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cell = Math.max(5, Math.min(11, Math.round(W / 132)));
      // Size the word to fill the width, then sample it onto the stitch grid.
      const probe = document.createElement("canvas").getContext("2d");
      probe.font = `400 100px "Geist Serif", Georgia, serif`;
      const m = probe.measureText(text);
      const size = (W * 0.94 / m.width) * 100;
      const ascent = m.actualBoundingBoxAscent / 100 * size, descent = Math.max(0, m.actualBoundingBoxDescent / 100 * size);
      const pad = cell * 3;
      H = Math.ceil((ascent + descent + pad * 2) / cell) * cell;
      const off = document.createElement("canvas");
      off.width = Math.ceil(W); off.height = H;
      const o = off.getContext("2d");
      o.font = `400 ${size}px "Geist Serif", Georgia, serif`;
      o.textBaseline = "alphabetic"; o.textAlign = "center";
      o.fillStyle = "#000";
      o.fillText(text, W / 2, pad + ascent);
      const data = o.getImageData(0, 0, off.width, off.height).data;
      const at = (x, y) => data[(Math.min(off.height - 1, y) * off.width + Math.min(off.width - 1, x)) * 4 + 3];
      const rand = rng(11);
      stitches = [];
      for (let y = 0; y + cell <= H; y += cell) {
        for (let x = 0; x + cell <= W; x += cell) {
          const q = cell / 4;
          const cover = (at(x + q | 0, y + q | 0) + at(x + 3 * q | 0, y + q | 0) + at(x + q | 0, y + 3 * q | 0) + at(x + 3 * q | 0, y + 3 * q | 0) + at(x + 2 * q | 0, y + 2 * q | 0)) / (5 * 255);
          if (cover < 0.42) continue;
          stitches.push({ x, y, t: (x / W) * 1.9 + rand() * 0.18 + (y / H) * 0.12, shade: 0.7 + rand() * 0.3, wob: rand() * 6.28 });
        }
      }
      stitches.sort((a, b) => a.t - b.t);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.height = `${H}px`;
    }

    function cross(x, y, s, k, lift, shade, second) {
      const inset = s * 0.16, a = x + inset, b = y + inset, c = x + s - inset, d = y + s - inset;
      const grow = 1 + lift * 0.35, cx = x + s / 2, cy = y + s / 2;
      const P = (px, py) => [cx + (px - cx) * grow, cy + (py - cy) * grow - lift * 3];
      ctx.lineWidth = s * 0.36; ctx.lineCap = "round";
      // Thread shadow on the cloth, then the thread.
      ctx.strokeStyle = `rgba(10, 20, 60, ${0.22 * k})`;
      ctx.beginPath();
      let [p1x, p1y] = P(a, d), [p2x, p2y] = P(c, b);
      ctx.moveTo(p1x + 0.8, p1y + 1.2); ctx.lineTo(p2x + 0.8, p2y + 1.2);
      if (second > 0) { const [p3x, p3y] = P(a, b), [p4x, p4y] = P(a + (c - a) * second, b + (d - b) * second); ctx.moveTo(p3x + 0.8, p3y + 1.2); ctx.lineTo(p4x + 0.8, p4y + 1.2); }
      ctx.stroke();
      const [cr, cg, cb] = lift > 0.05 ? lifted : thread.map((c) => Math.round(c * (0.82 + 0.18 * shade)));
      ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${k})`;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y); ctx.lineTo(p2x, p2y);
      if (second > 0) { const [p3x, p3y] = P(a, b), [p4x, p4y] = P(a + (c - a) * second, b + (d - b) * second); ctx.moveTo(p3x, p3y); ctx.lineTo(p4x, p4y); }
      ctx.stroke();
    }

    function needle(x, y) {
      ctx.save();
      ctx.translate(x, y); ctx.rotate(-0.9);
      ctx.strokeStyle = needleColor; ctx.lineWidth = 2.2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -46); ctx.stroke();
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, -41, 1.3, 3.2, 0, 0, Math.PI * 2); ctx.strokeStyle = needleColor; ctx.stroke();
      ctx.restore();
    }

    function draw(now) {
      const elapsed = reduce.matches ? 99 : started ? (now - start) / 1000 : 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // The cloth's holes, where stitches will go.
      ctx.fillStyle = "rgba(18,18,18,.08)";
      for (const s of stitches) ctx.fillRect(s.x - 0.6, s.y - 0.6, 1.2, 1.2);
      let front = null;
      const R = 70;
      for (const s of stitches) {
        const p = (elapsed - s.t) / 0.22;
        if (p <= 0) continue;
        let lift = 0;
        if (pointer.inside) {
          const dx = s.x + cell / 2 - pointer.x, dy = s.y + cell / 2 - pointer.y, dist = Math.hypot(dx, dy);
          if (dist < R) lift = (1 - dist / R) ** 2 * (0.75 + 0.25 * Math.sin(now / 160 + s.wob));
        }
        cross(s.x, s.y, cell, Math.min(1, p * 2), lift, s.shade, Math.max(0, Math.min(1, (p - 0.5) * 2)));
        if (p < 1) front = s;
      }
      if (front) needle(front.x + cell, front.y);
      return elapsed < (stitches.at(-1)?.t ?? 0) + 0.4;
    }

    function tick(now) {
      frame = 0;
      const sewing = draw(now);
      if (alive && visible && !document.hidden && (sewing || pointer.inside) && !reduce.matches) frame = requestAnimationFrame(tick);
    }
    const kick = () => { if (!frame) frame = requestAnimationFrame(tick); };

    const onMove = (event) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left; pointer.y = event.clientY - box.top; pointer.inside = true; kick();
    };
    const onLeave = () => { pointer.inside = false; kick(); };

    let resize;
    document.fonts.load('400 100px "Geist Serif"').finally(() => {
      if (!alive) return;
      layout();
      start = performance.now();
      draw(start);
      canvas.dataset.ready = "";
      resize = new ResizeObserver(() => { const w = canvas.parentElement.getBoundingClientRect().width; if (Math.abs(w - W) > 1) { layout(); draw(performance.now()); } });
      resize.observe(canvas.parentElement);
      const seen = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !started) { started = true; start = performance.now(); }
        if (visible) kick();
      }, { threshold: 0.3 });
      seen.observe(canvas);
      resize.seen = seen;
    });
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      resize?.disconnect(); resize?.seen?.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [text, thread.join(), lifted.join(), needleColor]);

  return <canvas ref={ref} className={`lp-sampler ${className}`} aria-hidden="true" />;
}
