"use client";
import { useEffect, useRef, useState } from "react";

export default function ParticlePortrait({ src = "/images/pfp.png", className = "" }) {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let destroyed = false;

    const W = 440;
    const H = 520;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    const mouse = { x: -999, y: -999, active: false };

    const handleMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * W;
      mouse.y = ((e.clientY - rect.top) / rect.height) * H;
      mouse.active = true;
    };

    const handleLeave = () => {
      mouse.active = false;
      mouse.x = -999;
      mouse.y = -999;
    };

    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerleave", handleLeave);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src || "/images/pfp.png";

    img.onload = () => {
      if (destroyed) return;

      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const octx = off.getContext("2d");
      if (!octx) return;

      const scale = Math.min((W * 0.88) / img.width, (H * 0.94) / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = (W - dw) / 2;
      const dy = H - dh;
      octx.drawImage(img, dx, dy, dw, dh);

      const { data } = octx.getImageData(0, 0, W, H);
      const particles = [];
      const gap = 3;

      for (let y = 0; y < H; y += gap) {
        for (let x = 0; x < W; x += gap) {
          const idx = (y * W + x) * 4;
          const a = data[idx + 3];
          if (a < 80) continue;

          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];

          const bottomFade =
            y > H * 0.84 ? Math.max(0, 1 - (y - H * 0.84) / (H * 0.16)) : 1;
          const alpha = Math.min(1, (a / 255) * bottomFade);
          if (alpha < 0.05) continue;

          particles.push({
            ox: x,
            oy: y,
            x: x + (Math.random() - 0.5) * 36,
            y: y + (Math.random() - 0.5) * 36,
            vx: 0,
            vy: 0,
            size: 2.35,
            color: `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }

      setReady(true);

      const render = (now) => {
        if (destroyed) return;
        ctx.clearRect(0, 0, W, H);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const driftX = reducedMotion ? 0 : Math.sin(now * 0.0012 + p.phase) * 0.55;
          const driftY = reducedMotion ? 0 : Math.cos(now * 0.001 + p.phase) * 0.55;
          const tx = p.ox + driftX;
          const ty = p.oy + driftY;

          if (mouse.active && !reducedMotion) {
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const distSq = dx * dx + dy * dy;
            const radius = 64;
            if (distSq < radius * radius && distSq > 0.1) {
              const dist = Math.sqrt(distSq);
              const force = ((radius - dist) / radius) * 3.8;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx += (tx - p.x) * 0.09;
          p.vy += (ty - p.y) * 0.09;
          p.vx *= 0.82;
          p.vy *= 0.82;
          p.x += p.vx;
          p.y += p.vy;

          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }

        if (!reducedMotion) {
          rafId = requestAnimationFrame(render);
        }
      };

      rafId = requestAnimationFrame(render);
    };

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("pointerleave", handleLeave);
    };
  }, [src]);

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <canvas
        ref={canvasRef}
        aria-label="Interactive full-color particle portrait"
        className={`w-full max-w-[360px] sm:max-w-[420px] h-auto aspect-[440/520] transition-opacity duration-700 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />
      {!ready && (
        <img
          src={src || "/images/pfp.png"}
          alt="Portrait"
          className="absolute inset-0 m-auto w-56 opacity-30"
        />
      )}
    </div>
  );
}
