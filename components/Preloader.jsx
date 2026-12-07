"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function Preloader() {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("rommar_gate_seen")) {
        setDone(true);
        return;
      }
    } catch {}

    const start = performance.now();
    const duration = 750;
    let raf = 0;

    const tick = (now) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setDone(true);
          try {
            sessionStorage.setItem("rommar_gate_seen", "1");
          } catch {}
        }, 140);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: "easeInOut" } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0a0a0a] text-[#eeece8] px-6"
        >
          <div className="w-full max-w-xs space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-mono-code tracking-[0.18em] uppercase text-[#eeece8]/60">
                Rommar Samonte
              </span>
              <span className="font-display text-3xl font-light tabular-nums">
                {progress}
                <span className="text-[#eeece8]/60">%</span>
              </span>
            </div>
            <div className="w-full h-[2px] bg-[#eeece8]/15 overflow-hidden">
              <div
                className="h-full bg-[#eeece8] transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
