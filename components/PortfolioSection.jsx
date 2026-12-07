"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Code2,
  Download,
  ExternalLink,
  FolderGit2,
  Layers,
  Maximize2,
  Trophy,
  X,
} from "lucide-react";
import TechIcon from "./TechIcons";

const TABS = [
  { id: "projects", label: "Projects", Icon: Code2 },
  { id: "certificates", label: "Certificates", Icon: Award },
  { id: "achievements", label: "Achievements", Icon: Trophy },
  { id: "tech", label: "Tech Stack", Icon: Layers },
];

export default function PortfolioSection({ data, activeTab, setActiveTab }) {
  const [selectedProject, setSelectedProject] = useState(null);
  const [hoveredProjId, setHoveredProjId] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const lightboxImgRef = useRef(null);

  useEffect(() => {
    const open = Boolean(selectedProject || lightbox);
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => {
      if (e.key === "Escape") {
        setLightbox(null);
        setSelectedProject(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedProject, lightbox]);

  const enterFullscreen = () => {
    const el = lightboxImgRef.current;
    if (!el) return;
    (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
  };

  const projects = data?.projects || [];
  const certificates = data?.certificates || [];
  const achievements = data?.achievements || [];
  const techStack = data?.techStack || [];

  return (
    <section
      id="portfolio"
      data-band="dark"
      data-chapter="(03) Selected work"
      className="max-w-[1360px] mx-auto px-5 sm:px-10 lg:px-16 py-24 sm:py-32"
    >
      {/* Editorial Section Header */}
      <div className="editorial-divider mb-6" />
      <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
        <div className="flex items-center gap-6">
          <span className="text-xs font-mono-code text-[var(--fg-muted)]">
            (03)
          </span>
          <span className="section-label">Selected Work &amp; Skills</span>
        </div>
        <span className="text-xs text-[var(--fg-muted)]">
          Projects, certificates, awards &amp; stack
        </span>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
        <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.035em] leading-[1.02]">
          Work I&apos;ve had
          <br />a hand in
        </h2>

        {/* Segmented Editorial Tab Switcher */}
        <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] self-start lg:self-end">
          {TABS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition cursor-pointer ${
                  active ? "text-[var(--canvas)]" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="editorial-tab-pill"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-[var(--fg)]"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === "projects" && (
          <motion.div
            key="projects"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {projects.length === 0 ? (
              <div className="border-y border-[var(--line)] py-16 text-center">
                <FolderGit2 className="w-8 h-8 text-[var(--fg-muted)] mx-auto mb-3 opacity-85" />
                <h3 className="font-display text-2xl font-bold mb-2">
                  Projects in progress
                </h3>
                <p className="text-sm text-[var(--fg-muted)] max-w-md mx-auto">
                  Currently building back-end and web applications. Add new
                  projects with screenshots anytime from the Admin panel.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {projects.map((proj, idx) => {
                  const isHovered = hoveredProjId === proj.id;
                  return (
                    <article
                      key={proj.id}
                      onMouseEnter={() => setHoveredProjId(proj.id)}
                      onMouseLeave={() => setHoveredProjId(null)}
                      onClick={() => setSelectedProject(proj)}
                      className="group relative py-8 sm:py-10 grid md:grid-cols-12 gap-4 items-center cursor-pointer transition"
                    >
                      <div className="md:col-span-1 text-xs font-mono-code text-[var(--fg-muted)]">
                        {String(idx + 1).padStart(2, "0")}
                      </div>

                      <div className="md:col-span-6 space-y-2">
                        <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] group-hover:translate-x-2 transition-transform duration-300">
                          {proj.title}
                        </h3>
                        <p className="text-sm text-[var(--fg-muted)] max-w-lg line-clamp-2">
                          {proj.shortDescription || proj.description}
                        </p>
                      </div>

                      <div className="md:col-span-4 flex flex-wrap md:justify-end gap-2">
                        {(proj.technologies || []).slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="text-xs text-[var(--fg-muted)] inline-flex items-center gap-1.5"
                          >
                            <span className="w-1 h-1 rounded-full bg-[var(--fg)]" />
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="md:col-span-1 flex md:justify-end">
                        <span className="w-10 h-10 rounded-full border border-[var(--line)] group-hover:border-[var(--fg)] group-hover:bg-[var(--fg)] group-hover:text-white grid place-items-center transition">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>

                      {/* Desktop Floating Hover Preview Card */}
                      <AnimatePresence>
                        {isHovered && proj.image && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.92, y: 8 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 6 }}
                            transition={{ duration: 0.22 }}
                            className="hidden lg:block pointer-events-none absolute left-[24%] top-1/2 -translate-y-1/2 z-30 w-72 aspect-[16/10] rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-[#111]"
                          >
                            <img
                              src={proj.image}
                              alt={proj.title}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                              <span className="w-20 h-20 rounded-full bg-[var(--fg)] text-[var(--canvas)] text-xs font-medium grid place-items-center shadow-xl">
                                Details ↗
                              </span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </article>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "certificates" && (
          <motion.div
            key="certificates"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {certificates.length === 0 ? (
              <div className="border-y border-[var(--line)] py-14 text-center">
                <Award className="w-8 h-8 text-[var(--fg-muted)] mx-auto mb-3 opacity-85" />
                <p className="text-sm text-[var(--fg-muted)]">
                  No certificates uploaded yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {certificates.map((cert, idx) => (
                  <div
                    key={cert.id}
                    className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 flex flex-col justify-between transition hover:border-[var(--fg)]/50"
                  >
                    {cert.image ? (
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({
                            src: cert.image,
                            title: cert.title,
                            downloadable: true,
                          })
                        }
                        className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-black/40 border border-[var(--line)] cursor-pointer"
                      >
                        <img
                          src={cert.image}
                          alt={cert.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                          <span className="px-4 py-2 rounded-full bg-[var(--fg)] text-[var(--canvas)] text-xs font-medium inline-flex items-center gap-1.5">
                            <Maximize2 className="w-3.5 h-3.5" /> Inspect
                          </span>
                        </div>
                      </button>
                    ) : (
                      <div className="aspect-[4/3] rounded-xl border border-[var(--line)] flex flex-col items-center justify-center text-[var(--fg-muted)]">
                        <Award className="w-10 h-10 mb-2 text-[var(--fg-muted)]" />
                        <span className="text-xs font-mono-code">No Image</span>
                      </div>
                    )}

                    <div className="mt-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-[11px] font-mono-code text-[var(--fg-muted)]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <h3 className="font-semibold text-sm leading-snug mt-0.5">
                          {cert.title}
                        </h3>
                        <p className="text-xs text-[var(--fg-muted)] mt-1">
                          {[cert.issuer, cert.date].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      {cert.image && (
                        <a
                          href={cert.image}
                          download
                          aria-label={`Download ${cert.title}`}
                          className="p-2 rounded-full border border-[var(--line)] hover:border-[var(--fg)] transition shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "achievements" && (
          <motion.div
            key="achievements"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {achievements.length === 0 ? (
              <div className="border-y border-[var(--line)] py-14 text-center">
                <Trophy className="w-8 h-8 text-[var(--fg-muted)] mx-auto mb-3 opacity-85" />
                <p className="text-sm text-[var(--fg-muted)]">
                  No achievements added yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {achievements.map((ach, idx) => (
                  <div
                    key={ach.id}
                    className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 flex flex-col"
                  >
                    {ach.image ? (
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({
                            src: ach.image,
                            title: ach.title,
                            downloadable: true,
                          })
                        }
                        className="aspect-[4/3] rounded-xl overflow-hidden bg-black/40 border border-[var(--line)] mb-4 cursor-pointer"
                      >
                        <img
                          src={ach.image}
                          alt={ach.title}
                          className="w-full h-full object-cover hover:scale-105 transition duration-500"
                        />
                      </button>
                    ) : (
                      <div className="aspect-[4/3] rounded-xl border border-[var(--line)] bg-[var(--canvas)]/40 mb-4 flex flex-col items-center justify-center text-[var(--fg-muted)]">
                        <Trophy className="w-10 h-10 mb-2 text-[var(--fg-muted)]" />
                        <span className="text-[11px] font-mono-code uppercase tracking-widest">
                          Photo Coming Soon
                        </span>
                      </div>
                    )}
                    <span className="text-[11px] font-mono-code text-[var(--fg-muted)]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="font-display font-bold text-base mt-0.5">
                      {ach.title}
                    </h3>
                    <p className="text-xs text-[var(--fg-muted)] mt-0.5">
                      {[ach.issuer, ach.date].filter(Boolean).join(" · ")}
                    </p>
                    {ach.description && (
                      <p className="text-xs text-[var(--fg-muted)] mt-2 leading-relaxed">
                        {ach.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "tech" && (
          <motion.div
            key="tech"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
          >
            {techStack.map((t, idx) => (
              <div
                key={t.id || t.name}
                className="group rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 flex flex-col justify-between gap-5 transition hover:border-[var(--fg)] hover:-translate-y-1"
              >
                <div className="flex items-start justify-between">
                  <span className="text-[11px] font-mono-code text-[var(--fg-muted)] group-hover:text-[var(--fg-muted)] transition">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <TechIcon
                    iconKey={t.iconKey}
                    name={t.name}
                    color={t.color || "#eeece8"}
                  />
                </div>
                <div className="font-display font-semibold text-base tracking-tight">
                  {t.name}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-[#0a0a0a]/90 backdrop-blur-md overflow-y-auto p-4 sm:p-8"
            onClick={(e) =>
              e.target === e.currentTarget && setSelectedProject(null)
            }
          >
            <div className="max-w-5xl mx-auto mt-8 mb-12 rounded-3xl border border-white/15 bg-[#111114] text-[#eeece8] p-6 sm:p-10 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3 text-sm">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="btn-outline-editorial !border-white/20 !text-white !px-4 !py-1.5 text-xs"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                  <span className="text-white/50 text-xs sm:text-sm">
                    Projects &gt;{" "}
                    <span className="text-white font-medium">
                      {selectedProject.title}
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="w-9 h-9 rounded-full border border-white/15 grid place-items-center hover:border-[var(--fg)] transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-6 space-y-6">
                  <h3 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em]">
                    {selectedProject.title}
                  </h3>
                  <p className="text-sm sm:text-base text-white/65 leading-relaxed whitespace-pre-line">
                    {selectedProject.description ||
                      selectedProject.shortDescription}
                  </p>

                  {Array.isArray(selectedProject.technologies) &&
                    selectedProject.technologies.length > 0 && (
                      <div>
                        <p className="section-label text-[var(--fg-muted)] mb-3">
                          Technologies Used
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {selectedProject.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="px-3 py-1 rounded-full bg-white/5 border border-white/15 text-xs text-white/90"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                  <div className="flex flex-wrap gap-3 pt-2">
                    {selectedProject.liveUrl && (
                      <a
                        href={selectedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-editorial !py-2.5 !px-5 text-xs"
                      >
                        <span>Visit Site</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {selectedProject.githubUrl && (
                      <a
                        href={selectedProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline-editorial !border-white/20 !text-white !py-2.5 !px-5 text-xs"
                      >
                        Source Code <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="rounded-2xl overflow-hidden border border-white/15 bg-black">
                    {selectedProject.image ? (
                      <img
                        src={selectedProject.image}
                        alt={selectedProject.title}
                        className="w-full h-auto block"
                      />
                    ) : (
                      <div className="aspect-video grid place-items-center text-white/40 text-sm">
                        No preview image uploaded
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] bg-[#0a0a0a]/92 backdrop-blur-md p-4 sm:p-8 flex flex-col items-center justify-center"
            onClick={(e) => e.target === e.currentTarget && setLightbox(null)}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close lightbox"
              className="fixed top-5 right-5 w-10 h-10 rounded-full border border-white/20 bg-[#141414] text-white grid place-items-center hover:border-[var(--fg)] transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="max-w-4xl w-full space-y-4 text-center">
              <img
                ref={lightboxImgRef}
                src={lightbox.src}
                alt={lightbox.title}
                className="max-h-[76vh] w-auto mx-auto rounded-2xl border border-white/15 shadow-2xl"
              />
              <div className="flex flex-wrap items-center justify-center gap-3 text-white">
                <span className="text-sm font-medium">{lightbox.title}</span>
                <button
                  type="button"
                  onClick={enterFullscreen}
                  className="btn-outline-editorial !border-white/20 !text-white !px-4 !py-2 text-xs"
                >
                  <Maximize2 className="w-3.5 h-3.5" /> Fullscreen
                </button>
                {lightbox.downloadable && (
                  <a
                    href={lightbox.src}
                    download
                    className="btn-editorial !px-4 !py-2 text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
