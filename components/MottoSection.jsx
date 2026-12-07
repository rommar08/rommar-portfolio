"use client";
import { useState } from "react";
import { Code2, RotateCcw, X } from "lucide-react";

export default function MottoSection({ techCount = 8, projectCount = 0 }) {
  const [hoverPos, setHoverPos] = useState({ x: 50, y: 50, active: false });
  const [broken, setBroken] = useState(false);
  const [showCode, setShowCode] = useState(false);

  return (
    <section
      data-band="dark"
      className="relative max-w-[1360px] mx-auto px-5 sm:px-10 lg:px-16 py-24 sm:py-36 text-center"
    >
      <p className="section-label text-[var(--fg-muted)] mb-8">My Motto</p>

      {/* Interactive Giant Motto with Honest-Version Spotlight Lens */}
      <div
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setHoverPos({
            x: ((e.clientX - r.left) / r.width) * 100,
            y: ((e.clientY - r.top) / r.height) * 100,
            active: true,
          });
        }}
        onPointerLeave={() => setHoverPos((p) => ({ ...p, active: false }))}
        className="relative inline-block select-none cursor-crosshair py-4"
      >
        <h2
          className={`font-display text-5xl sm:text-7xl lg:text-[96px] font-extrabold tracking-[-0.04em] leading-[0.98] transition-all duration-500 ${
            broken ? "skew-x-6 -rotate-2 tracking-[0.06em] opacity-85" : ""
          }`}
        >
          <span className="block">Good code</span>
          <span className="block">
            is <span className="text-[var(--fg-muted)] italic font-light">invisible.</span>
          </span>
        </h2>

        {/* Honest version revealed inside circular hover spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[var(--canvas)] transition-opacity duration-200"
          style={{
            opacity: hoverPos.active ? 1 : 0,
            clipPath: `circle(96px at ${hoverPos.x}% ${hoverPos.y}%)`,
          }}
        >
          <div className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.03em] leading-tight px-4">
            <span className="underline decoration-2 underline-offset-8">Clean back-ends</span>{" "}
            <span>just work.</span>
          </div>
        </div>
      </div>

      <p className="mt-6 text-xs sm:text-sm text-[var(--fg-muted)]">
        Hover to read the honest version
      </p>

      <div className="mt-7 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => setBroken((b) => !b)}
          className="btn-outline-editorial !px-5 !py-2 text-xs"
        >
          {broken ? (
            <>
              <RotateCcw className="w-3.5 h-3.5" /> Fix it
            </>
          ) : (
            "Break it"
          )}
        </button>

        <button
          type="button"
          onClick={() => setShowCode((s) => !s)}
          className="btn-outline-editorial !px-5 !py-2 text-xs"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>{showCode ? "Hide the code" : "Show the code"}</span>
        </button>
      </div>

      {/* Inline Code Inspector Drawer */}
      {showCode && (
        <div className="mt-8 max-w-xl mx-auto text-left rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 font-mono-code text-xs leading-relaxed">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--line)]">
            <span className="text-[var(--fg)]">rommar.portfolio // runtime</span>
            <button
              type="button"
              onClick={() => setShowCode(false)}
              aria-label="Close code inspector"
              className="text-[var(--fg-muted)] hover:text-[var(--fg)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <pre className="overflow-x-auto text-[var(--fg-muted)]">{`{
  "framework": "Next.js 14 App Router",
  "styling": "Tailwind CSS + Dynamic Scroll Theme Tokens",
  "motion": "Framer Motion + Interactive Particle Canvas",
  "cms": "Local JSON Store + Signed HttpOnly Session Auth",
  "techStackCount": ${techCount},
  "projectsPublished": ${projectCount}
}`}</pre>
        </div>
      )}
    </section>
  );
}
