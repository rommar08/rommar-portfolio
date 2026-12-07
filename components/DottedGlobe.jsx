"use client";
import { useEffect, useRef, useState } from "react";

export default function DottedGlobe({ location = "Daet, PH", forceDark = false }) {
  const canvasRef = useRef(null);
  const [timeStr, setTimeStr] = useState("");

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Manila",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setTimeStr(formatted);
      } catch {
        setTimeStr("PHT");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 68;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const radius = 28;
    const cx = size / 2;
    const cy = size / 2;

    const pts = [];
    const total = 220;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      pts.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r });
    }

    let angle = 0;
    let raf = 0;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);

      const isLight =
        !forceDark &&
        document.documentElement.getAttribute("data-theme") === "light";
      const dotRgb = isLight ? "10, 10, 10" : "238, 236, 232";

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${dotRgb}, 0.2)`;
      ctx.lineWidth = 1;
      ctx.stroke();

      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const rx = p.x * cosA - p.z * sinA;
        const rz = p.x * sinA + p.z * cosA;
        if (rz < -0.15) continue;

        const px = cx + rx * radius;
        const py = cy + p.y * radius;
        const alpha = Math.max(0.14, (rz + 0.2) * 0.78);

        ctx.fillStyle =
          i === 42
            ? isLight
              ? "#0a0a0a"
              : "#ffffff"
            : `rgba(${dotRgb}, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, i === 42 ? 2.4 : 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        angle += 0.008;
        raf = requestAnimationFrame(draw);
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [forceDark]);

  return (
    <div className="inline-flex items-center gap-3.5">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="w-[68px] h-[68px] shrink-0"
      />
      <div className="text-left leading-snug">
        <div className="text-xs font-medium flex items-center gap-2">
          <span>{location}</span>
          <span className="font-mono-code text-[var(--fg-muted)]">
            {timeStr}
          </span>
        </div>
        <div className="text-[11px] text-[var(--fg-muted)]">
          GMT+8 · Philippines
        </div>
      </div>
    </div>
  );
}
