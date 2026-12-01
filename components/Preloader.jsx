"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function Preloader() {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("rommar_preloaded")) {
        setDone(true);
        return;
      }
    } catch {}

    let start = performance.now();
    const duration = 850;
    let raf = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setDone(true);
          try {
            sessionStorage.setItem("rommar_preloaded", "1");
          } catch {}
        }, 160);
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
          exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeInOut" } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050816] text-white px-6"
        >
          <div className="flex flex-col items-center w-full max-w-xs">
            <div className="font-display text-6xl sm:text-7xl font-extrabold tracking-tight tabular-nums">
              {progress}
              <span className="text-[#3b82f6]">%</span>
            </div>
            <div className="mt-5 w-full h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-blue-400 to-indigo-400 transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-4 text-xs tracking-[0.28em] uppercase text-slate-400">
              Loading assets...
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
