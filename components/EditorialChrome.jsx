"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Code2, Equal, Moon, Sun, X } from "lucide-react";
import DottedGlobe from "./DottedGlobe";

const MENU_LINKS = [
  { num: "01", label: "About", sub: "Who I am", href: "#about" },
  { num: "02", label: "Journey", sub: "Education & experience", href: "#experience" },
  { num: "03", label: "Work", sub: "Projects, certs & tech", href: "#portfolio" },
  { num: "04", label: "After hours", sub: "On repeat", href: "#music" },
  { num: "05", label: "Contact", sub: "Say hello", href: "#contact" },
];

export default function EditorialChrome({
  menuOpen,
  setMenuOpen,
  activeChapter,
  scrollProgress,
  themeMode,
  setThemeMode,
  socials = [],
  onOpenCode,
  locationLabel = "Daet, PH",
}) {
  const dotRef = useRef(null);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let mx = -100,
      my = -100,
      cx = -100,
      cy = -100,
      raf = 0;

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      const interactive = e.target.closest("a, button, input, textarea, label");
      dotRef.current?.classList.toggle("is-stick", Boolean(interactive));
    };

    const loop = () => {
      cx += (mx - cx) * 0.22;
      cy += (my - cy) * 0.22;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolledPastHero(window.scrollY > 360);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, setMenuOpen]);

  const railDots = 24;
  const activeRailIndex = Math.min(
    railDots - 1,
    Math.max(0, Math.round(scrollProgress * (railDots - 1)))
  );

  return (
    <>
      <div className="editorial-grain" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot hidden lg:block" aria-hidden="true" />

      {/* Right-Edge Dotted Scroll Rail */}
      <aside
        aria-hidden="true"
        className="hidden md:flex fixed right-3.5 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-2 pointer-events-none"
      >
        {Array.from({ length: railDots }).map((_, i) => {
          const isActive = i === activeRailIndex;
          return (
            <span
              key={i}
              className={`rounded-full transition-all duration-300 ${
                isActive
                  ? "w-2 h-2 bg-[var(--fg)]"
                  : i % 5 === 0
                  ? "w-2 h-[1px] bg-[var(--fg-faint)]"
                  : "w-1 h-1 bg-[var(--fg-faint)]"
              }`}
            />
          );
        })}
      </aside>

      {/* Left-Edge Rotated Chapter Breadcrumb */}
      {activeChapter && (
        <div
          aria-hidden="true"
          className="hidden xl:flex fixed left-5 bottom-10 z-40 items-center gap-2 pointer-events-none [writing-mode:vertical-rl] rotate-180 text-[11px] font-mono-code tracking-wider text-[var(--fg-muted)]"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--fg)]" />
          <span>{activeChapter}</span>
        </div>
      )}

      {/* Floating Bottom-Center Dock */}
      <div
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 editorial-dock rounded-full p-1 flex items-center gap-1 shadow-xl max-w-[calc(100vw-1.5rem)]"
        role="region"
        aria-label="Quick controls"
      >
        <button
          type="button"
          onClick={onOpenCode}
          title="View site architecture"
          className="w-8 h-8 rounded-full grid place-items-center text-[var(--fg-muted)] hover:text-[var(--fg)] transition cursor-pointer"
        >
          <Code2 className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center rounded-full p-0.5 bg-[var(--line)]/40">
          {[
            { id: "auto", label: "Auto" },
            { id: "dark", label: "Dark" },
            { id: "light", label: "Light" },
          ].map((mode) => {
            const active = themeMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setThemeMode(mode.id)}
                className={`px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-[var(--fg)] text-[var(--canvas)]"
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setThemeMode(themeMode === "light" ? "dark" : "light")}
          aria-label="Toggle light or dark canvas"
          className="w-8 h-8 rounded-full grid place-items-center text-[var(--fg-muted)] hover:text-[var(--fg)] transition cursor-pointer"
        >
          {themeMode === "light" ? (
            <Moon className="w-3.5 h-3.5" />
          ) : (
            <Sun className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Floating Bottom-Right Minimalist Monochrome Menu FAB */}
      <AnimatePresence>
        {scrolledPastHero && !menuOpen && (
          <motion.button
            type="button"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            onClick={() => setMenuOpen(true)}
            aria-label="Open site menu"
            className="fixed bottom-4 right-4 sm:right-6 z-40 w-12 h-12 rounded-full bg-[var(--fg)] text-[var(--canvas)] shadow-xl grid place-items-center hover:scale-105 transition cursor-pointer"
          >
            <Equal className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Full-Screen Editorial Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[70] bg-[#0a0a0a]/96 backdrop-blur-2xl text-[#eeece8] flex flex-col justify-between p-6 sm:p-10 lg:px-16 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
          >
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium flex items-center gap-2">
                <span>Rommar Samonte</span>
                <span className="inline-flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#eeece8]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#eeece8]/40" />
                </span>
              </div>
              <a
                href="#contact"
                onClick={() => setMenuOpen(false)}
                className="t-link text-sm text-[#eeece8]"
              >
                Let&apos;s talk ↗
              </a>
            </div>

            <nav className="my-auto py-8 space-y-2 sm:space-y-3">
              {MENU_LINKS.map((link, idx) => (
                <motion.a
                  key={link.num}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.35 }}
                  className="group flex items-baseline gap-4 sm:gap-8 py-1.5 border-b border-white/10 hover:border-white/50 transition"
                >
                  <span className="text-xs font-mono-code text-white/50 w-8 shrink-0">
                    ({link.num})
                  </span>
                  <span className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] group-hover:translate-x-2 transition-transform duration-300">
                    {link.label}
                  </span>
                  <span className="hidden sm:inline text-sm text-white/45 group-hover:text-white/80 transition">
                    {link.sub}
                  </span>
                </motion.a>
              ))}
            </nav>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
              <DottedGlobe location={locationLabel} forceDark />

              <div className="flex items-center gap-5">
                {socials.map((s) => (
                  <a
                    key={s.id || s.platform}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm text-white/70 hover:text-white transition"
                  >
                    {s.platform}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close site menu"
                  className="w-12 h-12 rounded-full bg-[#eeece8] hover:bg-white text-[#0a0a0a] grid place-items-center transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
