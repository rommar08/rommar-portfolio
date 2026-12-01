"use client";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

export default function LanyardCard({ profile }) {
  const containerRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 140, damping: 14, mass: 1.1 });
  const y = useSpring(rawY, { stiffness: 140, damping: 14, mass: 1.1 });

  // Realistic pendulum swing & 3D tilt driven by drag offset
  const rotateZ = useTransform(x, [-160, 160], [18, -18]);
  const rotateY = useTransform(x, [-160, 160], [-22, 22]);
  const rotateX = useTransform(y, [-120, 140], [16, -16]);

  // Dynamic lanyard strap geometry from anchor (top center) to clip
  const strapHeight = useTransform(y, (val) => Math.max(95, 130 + val * 0.72));
  const strapAngle = useTransform([x, y], ([lx, ly]) => {
    const dy = Math.max(85, 130 + ly);
    return (-Math.atan2(lx, dy) * 180) / Math.PI;
  });

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (e) => {
    if (dragging) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const centerX = rect.left + rect.width / 2;
      const restY = rect.top + 250;
      const dx = Math.max(-150, Math.min(150, e.clientX - centerX));
      const dy = Math.max(-70, Math.min(130, e.clientY - restY));
      rawX.set(dx);
      rawY.set(dy);
    }
  };

  const handlePointerUp = () => {
    setDragging(false);
    rawX.set(0);
    rawY.set(0);
  };

  const handleHoverMove = (e) => {
    if (dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * 26);
    rawY.set(ny * 18);
  };

  const handleHoverLeave = () => {
    if (!dragging) {
      rawX.set(0);
      rawY.set(0);
    }
  };

  const pfp = profile?.pfp || "/images/pfp.png";
  const strapLabel = profile?.lanyardStrap || "Rommar Samonte";
  const fullName = (profile?.name || "Rommar Talento Samonte").toUpperCase();
  const tagText = profile?.lanyardTag || "BSIT • BACK END DEV";
  const footerText = profile?.lanyardFooter || "PORTFOLIO 2026";

  return (
    <div
      ref={containerRef}
      className="relative mx-auto flex flex-col items-center justify-start h-[410px] sm:h-[490px] select-none touch-pan-y"
      style={{ perspective: 1200 }}
    >
      {/* Top Anchor Glow */}
      <div className="w-16 h-1.5 rounded-full bg-gradient-to-r from-transparent via-blue-400/60 to-transparent mb-0.5" />

      {/* Swinging Lanyard Strap */}
      <motion.div
        style={{
          height: strapHeight,
          rotate: strapAngle,
          transformOrigin: "top center",
        }}
        className="relative w-8 sm:w-9 flex flex-col items-center justify-between pointer-events-none z-10"
      >
        <div className="w-full h-full rounded-b-sm bg-gradient-to-b from-[#0b1120] via-[#111c36] to-[#0b1120] border-x border-blue-400/25 shadow-lg flex flex-col items-center justify-center gap-3 overflow-hidden py-2">
          <span className="text-[9px] font-mono-code tracking-[0.22em] text-blue-300/80 uppercase [writing-mode:vertical-rl] rotate-180 whitespace-nowrap">
            {strapLabel}
          </span>
        </div>
        {/* Metallic Clip */}
        <div className="w-5 h-5 -mt-1 rounded-sm bg-gradient-to-b from-slate-300 via-slate-500 to-slate-700 border border-slate-300/60 shadow-md flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-slate-900" />
        </div>
      </motion.div>

      {/* Draggable 3D ID Card */}
      <motion.div
        style={{
          x,
          y,
          rotateZ,
          rotateY,
          rotateX,
          transformStyle: "preserve-3d",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={(e) => {
          handlePointerMove(e);
          handleHoverMove(e);
        }}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handleHoverLeave}
        className={`relative -mt-1 w-[228px] sm:w-[272px] touch-none rounded-2xl border border-blue-400/30 bg-gradient-to-br from-[#0e172e] via-[#091024] to-[#050816] p-3 sm:p-3.5 shadow-[0_28px_60px_-15px_rgba(37,99,235,0.45)] ${
          dragging ? "cursor-grabbing scale-[1.02]" : "cursor-grab"
        } transition-transform duration-150`}
      >
        {/* Punch hole slot */}
        <div className="mx-auto mb-2.5 w-11 h-2.5 rounded-full bg-[#050816] border border-slate-600/60 shadow-inner" />

        {/* Glossy diagonal sheen */}
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-45"
          style={{
            background:
              "linear-gradient(125deg, rgba(255,255,255,0.16) 0%, transparent 38%, rgba(59,130,246,0.12) 100%)",
          }}
        />

        {/* Inner Poster Card */}
        <div className="relative rounded-xl overflow-hidden border border-slate-700/70 bg-gradient-to-b from-[#e2e8f0] via-[#cbd5e1] to-[#0f172a] text-slate-950">
          {/* Card Top Header */}
          <div className="px-3 pt-2.5 pb-1 flex items-start justify-between">
            <div>
              <span className="inline-block px-1.5 py-0.5 rounded bg-slate-900 text-[9px] font-bold tracking-widest text-blue-400 uppercase">
                ASPIRING
              </span>
              <div className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight leading-none text-slate-950 mt-0.5">
                DEVELOPER
              </div>
            </div>
            <img
              src="/images/ucn-logo.jpg"
              alt="UCN Emblem"
              className="w-7 h-7 rounded-md object-cover border border-slate-900/20 shadow-sm"
            />
          </div>

          {/* Portrait + Vertical Label */}
          <div className="relative flex items-end justify-center pt-1 px-3 min-h-[168px] sm:min-h-[195px] bg-gradient-to-b from-transparent via-slate-900/10 to-slate-950/90">
            <img
              src={pfp}
              alt={profile?.name || "Rommar Samonte"}
              draggable={false}
              className="relative z-10 w-36 h-40 sm:w-44 sm:h-48 object-cover object-top drop-shadow-[0_12px_18px_rgba(2,6,23,0.65)]"
            />
            <span className="absolute right-1.5 bottom-9 text-[9px] font-mono-code font-bold tracking-[0.2em] text-slate-800/80 uppercase [writing-mode:vertical-rl]">
              {tagText}
            </span>

            {/* Name Banner Overlay */}
            <div className="absolute bottom-2 left-2.5 right-2.5 z-20 rounded-md bg-[#050816]/90 border border-blue-400/40 px-2.5 py-1.5 text-center backdrop-blur-sm">
              <div className="text-[11px] font-display font-bold tracking-wider text-white truncate">
                {fullName}
              </div>
            </div>
          </div>

          {/* Card Bottom Strip */}
          <div className="bg-[#050816] px-3 py-2 flex items-center justify-between text-[10px] font-mono-code text-slate-300 border-t border-slate-800">
            <span className="font-semibold tracking-wider text-blue-400">
              {footerText}
            </span>
            <span className="text-slate-400">Drag me ✦</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
