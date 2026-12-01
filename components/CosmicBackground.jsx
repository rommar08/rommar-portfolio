"use client";
import { useEffect, useRef } from "react";

export default function CosmicBackground({ dark = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const starCount = Math.min(130, Math.floor((width * height) / 11000));
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.4 + 0.35,
      baseAlpha: Math.random() * 0.6 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.008,
    }));

    let shootingStars = [];
    let nextShootAt = performance.now() + 1800;
    let rafId = 0;

    const spawnShootingStar = () => {
      const startX = Math.random() * width * 0.8 + width * 0.15;
      const startY = Math.random() * height * 0.4;
      shootingStars.push({
        x: startX,
        y: startY,
        vx: -8 - Math.random() * 5,
        vy: 5 + Math.random() * 4,
        len: 75 + Math.random() * 55,
        alpha: 1,
      });
    };

    const draw = (now) => {
      ctx.clearRect(0, 0, width, height);

      const starRgb = dark ? "226, 232, 240" : "37, 99, 235";
      for (const s of stars) {
        const twinkle = reducedMotion
          ? s.baseAlpha
          : s.baseAlpha + Math.sin(now * 0.002 * s.speed * 60 + s.phase) * 0.25;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${starRgb}, ${Math.max(0.08, Math.min(0.9, twinkle))})`;
        ctx.fill();
      }

      if (!reducedMotion && dark) {
        if (now > nextShootAt) {
          spawnShootingStar();
          nextShootAt = now + 2600 + Math.random() * 3400;
        }

        shootingStars = shootingStars.filter((st) => st.alpha > 0.02);
        for (const st of shootingStars) {
          const grad = ctx.createLinearGradient(
            st.x,
            st.y,
            st.x - st.vx * 6,
            st.y - st.vy * 6
          );
          grad.addColorStop(0, `rgba(191, 219, 254, ${st.alpha})`);
          grad.addColorStop(1, "rgba(59, 130, 246, 0)");

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.lineTo(st.x - st.vx * 6, st.y - st.vy * 6);
          ctx.stroke();

          st.x += st.vx;
          st.y += st.vy;
          st.alpha -= 0.018;
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [dark]);

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
      {/* Ambient Deep Cosmic Radial Glows */}
      <div
        className="absolute -top-40 -left-32 w-[46rem] h-[46rem] rounded-full blur-[130px] animate-glow"
        style={{
          background: dark
            ? "radial-gradient(circle, rgba(37, 99, 235, 0.26), rgba(30, 58, 138, 0.08) 55%, transparent 72%)"
            : "radial-gradient(circle, rgba(59, 130, 246, 0.16), transparent 70%)",
        }}
      />
      <div
        className="absolute top-[30%] -right-40 w-[42rem] h-[42rem] rounded-full blur-[140px]"
        style={{
          background: dark
            ? "radial-gradient(circle, rgba(56, 189, 248, 0.12), rgba(79, 70, 229, 0.08) 55%, transparent 72%)"
            : "radial-gradient(circle, rgba(99, 102, 241, 0.12), transparent 70%)",
        }}
      />
      <div
        className="absolute -bottom-40 left-[25%] w-[38rem] h-[38rem] rounded-full blur-[140px]"
        style={{
          background: dark
            ? "radial-gradient(circle, rgba(29, 78, 216, 0.16), transparent 70%)"
            : "radial-gradient(circle, rgba(59, 130, 246, 0.08), transparent 70%)",
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
