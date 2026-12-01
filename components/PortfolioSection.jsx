"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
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

export default function PortfolioSection({
  data,
  activeTab,
  setActiveTab,
}) {
  const [selectedProject, setSelectedProject] = useState(null);
  const [lightbox, setLightbox] = useState(null); // { src, title, downloadable }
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
    <section id="portfolio" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 md:py-28">
      <div className="text-center mb-10">
        <p className="text-xs font-mono-code uppercase tracking-[0.28em] text-blue-400 mb-3">
          Showcase
        </p>
        <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
          Portfolio
        </h2>
      </div>

      {/* Segmented Pill Tab Bar */}
      <div className="flex justify-center mb-10">
        <div className="glass-card !rounded-2xl p-1.5 inline-flex flex-wrap justify-center gap-1.5">
          {TABS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition cursor-pointer ${
                  active ? "text-white" : "text-[var(--mut)] hover:text-[var(--fg)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="portfolio-tab-pill"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 shadow-[0_8px_22px_-6px_rgba(37,99,235,0.75)]"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4" />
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
              <div className="glass-card p-10 text-center max-w-2xl mx-auto">
                <FolderGit2 className="w-10 h-10 text-blue-400 mx-auto mb-3 opacity-80" />
                <h3 className="font-display text-xl font-bold mb-2">
                  Projects Coming Soon
                </h3>
                <p className="text-sm text-[var(--mut)]">
                  Currently building back-end and full-stack projects. You can
                  add new projects with screenshots anytime from the Admin
                  panel.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((proj) => (
                  <article
                    key={proj.id}
                    className="glass-card flex flex-col justify-between p-4 group"
                  >
                    <div>
                      <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-900/90 border border-slate-800 mb-4">
                        {proj.image ? (
                          <img
                            src={proj.image}
                            alt={proj.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 bg-gradient-to-br from-slate-900 to-blue-950/40">
                            <Code2 className="w-10 h-10 text-blue-400/70 mb-2" />
                            <span className="text-xs font-mono-code">
                              {proj.title}
                            </span>
                          </div>
                        )}
                      </div>
                      <h3 className="font-display text-lg font-bold tracking-tight">
                        {proj.title}
                      </h3>
                      <p className="mt-2 text-sm text-[var(--mut)] line-clamp-3 leading-relaxed">
                        {proj.shortDescription || proj.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[var(--line)] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(proj)}
                        className="btn-secondary !px-4 !py-2 text-xs inline-flex items-center gap-1.5"
                      >
                        <span>Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-400 hover:underline inline-flex items-center gap-1"
                        >
                          Live <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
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
              <div className="glass-card p-10 text-center max-w-2xl mx-auto">
                <Award className="w-10 h-10 text-blue-400 mx-auto mb-3 opacity-80" />
                <p className="text-sm text-[var(--mut)]">
                  No certificates added yet. Upload certificates from the Admin
                  panel.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {certificates.map((cert) => (
                  <div key={cert.id} className="glass-card p-3.5 flex flex-col">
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
                        className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-950 border border-slate-800 cursor-pointer"
                      >
                        <img
                          src={cert.image}
                          alt={cert.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                          <span className="px-3.5 py-1.5 rounded-full bg-blue-600 text-white text-xs font-medium inline-flex items-center gap-1.5">
                            <Maximize2 className="w-3.5 h-3.5" /> View Fullscreen
                          </span>
                        </div>
                      </button>
                    ) : (
                      <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-blue-950/60 to-slate-900 border border-blue-500/20 flex flex-col items-center justify-center text-blue-400/80">
                        <Award className="w-12 h-12 mb-2" />
                        <span className="text-[11px] font-mono-code uppercase tracking-widest text-slate-400">
                          No Image
                        </span>
                      </div>
                    )}
                    <div className="mt-3 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm truncate">
                          {cert.title}
                        </h3>
                        <p className="text-xs text-[var(--mut)] truncate">
                          {[cert.issuer, cert.date].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      {cert.image && (
                        <a
                          href={cert.image}
                          download
                          aria-label={`Download ${cert.title}`}
                          className="p-2 rounded-lg border border-[var(--line)] hover:border-blue-400/50 transition shrink-0"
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
              <div className="glass-card p-10 text-center max-w-2xl mx-auto">
                <Trophy className="w-10 h-10 text-blue-400 mx-auto mb-3 opacity-80" />
                <p className="text-sm text-[var(--mut)]">
                  No achievements added yet. Add award photos in the Admin
                  panel.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {achievements.map((ach) => (
                  <div key={ach.id} className="glass-card p-4 flex flex-col">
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
                        className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-950 border border-slate-800 mb-3 cursor-pointer"
                      >
                        <img
                          src={ach.image}
                          alt={ach.title}
                          className="w-full h-full object-cover hover:scale-105 transition duration-500"
                        />
                      </button>
                    ) : (
                      <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-blue-950/60 to-slate-900 border border-blue-500/20 mb-3 flex flex-col items-center justify-center text-blue-400/80">
                        <Trophy className="w-14 h-14 mb-2" />
                        <span className="text-[11px] font-mono-code uppercase tracking-widest text-slate-400">
                          Photo Coming Soon
                        </span>
                      </div>
                    )}
                    <h3 className="font-display font-bold text-base">
                      {ach.title}
                    </h3>
                    <p className="text-xs text-blue-400 mt-0.5">
                      {[ach.issuer, ach.date].filter(Boolean).join(" · ")}
                    </p>
                    {ach.description && (
                      <p className="text-xs text-[var(--mut)] mt-2 leading-relaxed">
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
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
          >
            {techStack.map((t) => (
              <div
                key={t.id || t.name}
                style={{ "--c": t.color || "#3b82f6" }}
                className="glass-card tech-tile flex flex-col items-center justify-center gap-3 p-6 text-center"
              >
                <TechIcon
                  iconKey={t.iconKey}
                  name={t.name}
                  color={t.color || "#3b82f6"}
                />
                <span className="text-sm font-medium">{t.name}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Project Detail Modal (matching video's /project/... detail view) */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] bg-[#050816]/90 backdrop-blur-md overflow-y-auto p-4 sm:p-8"
            onClick={(e) =>
              e.target === e.currentTarget && setSelectedProject(null)
            }
          >
            <div className="max-w-5xl mx-auto mt-8 mb-12 glass-card p-6 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3 text-sm">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="btn-secondary !px-4 !py-2 text-xs"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                  <span className="text-[var(--mut)] text-xs sm:text-sm">
                    Projects &gt;{" "}
                    <span className="text-[var(--fg)] font-medium">
                      {selectedProject.title}
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="w-9 h-9 rounded-full border border-[var(--line)] grid place-items-center hover:border-blue-400/50 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-6 space-y-6">
                  <h3 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                    {selectedProject.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--mut)] leading-relaxed whitespace-pre-line">
                    {selectedProject.description ||
                      selectedProject.shortDescription}
                  </p>

                  {Array.isArray(selectedProject.technologies) &&
                    selectedProject.technologies.length > 0 && (
                      <div>
                        <p className="text-xs font-mono-code uppercase tracking-widest text-blue-400 mb-3 flex items-center gap-1.5">
                          <Code2 className="w-3.5 h-3.5" /> Technologies Used
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {selectedProject.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/25 text-xs font-medium text-[var(--fg)]"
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
                        className="btn-primary text-xs"
                      >
                        Live Demo <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {selectedProject.githubUrl && (
                      <a
                        href={selectedProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary text-xs"
                      >
                        Source Code <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="rounded-2xl overflow-hidden border border-slate-700/70 bg-slate-950 shadow-2xl">
                    {selectedProject.image ? (
                      <img
                        src={selectedProject.image}
                        alt={selectedProject.title}
                        className="w-full h-auto block"
                      />
                    ) : (
                      <div className="aspect-video grid place-items-center text-slate-500">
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

      {/* Image Lightbox Modal */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-[#050816]/90 backdrop-blur-md p-4 sm:p-8 flex flex-col items-center justify-center"
            onClick={(e) => e.target === e.currentTarget && setLightbox(null)}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close lightbox"
              className="fixed top-5 right-5 w-10 h-10 rounded-full border border-slate-700 bg-slate-900/90 text-white grid place-items-center hover:border-blue-400 transition"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="max-w-4xl w-full space-y-4 text-center">
              <img
                ref={lightboxImgRef}
                src={lightbox.src}
                alt={lightbox.title}
                className="max-h-[76vh] w-auto mx-auto rounded-2xl border border-slate-700/70 shadow-2xl"
              />
              <div className="flex flex-wrap items-center justify-center gap-3 text-white">
                <span className="text-sm font-medium">{lightbox.title}</span>
                <button
                  type="button"
                  onClick={enterFullscreen}
                  className="btn-secondary !text-white !border-slate-700 !bg-slate-900/80 !px-4 !py-2 text-xs"
                >
                  <Maximize2 className="w-3.5 h-3.5" /> Fullscreen
                </button>
                {lightbox.downloadable && (
                  <a
                    href={lightbox.src}
                    download
                    className="btn-primary !px-4 !py-2 text-xs"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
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
