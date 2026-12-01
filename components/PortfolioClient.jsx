"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  Briefcase,
  Code2,
  FileDown,
  GraduationCap,
  ImagePlus,
  Mail,
  MapPin,
  MessageSquare,
  Moon,
  Send,
  Share2,
  Sun,
  Trophy,
  User,
} from "lucide-react";
import CosmicBackground from "./CosmicBackground";
import Preloader from "./Preloader";
import Typewriter from "./Typewriter";
import LanyardCard from "./LanyardCard";
import SpotifyCard from "./SpotifyCard";
import PortfolioSection from "./PortfolioSection";

const WEB3KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_KEY ||
  "d7d9380b-13c5-4334-aa0e-18b4667702b1";

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "portfolio", label: "Portfolio" },
  { id: "contact", label: "Contact" },
];

const glowPointer = (e) => {
  const b = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - b.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - b.top}px`);
};

function SocialGlyph({ platform }) {
  const p = (platform || "").toLowerCase();
  if (p.includes("instagram")) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.5 6.5h.01" />
      </svg>
    );
  }
  if (p.includes("github")) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
    );
  }
  if (p.includes("facebook")) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }
  return <Share2 className="w-4 h-4" />;
}

export default function PortfolioClient({ initialData }) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [dark, setDark] = useState(true);
  const [activeNav, setActiveNav] = useState("home");
  const [activeTab, setActiveTab] = useState("projects");

  // Contact form state
  const [contactStatus, setContactStatus] = useState("");
  const [sendingContact, setSendingContact] = useState(false);

  // Guestbook comments state
  const [comments, setComments] = useState(initialData?.comments || []);
  const [commentName, setCommentName] = useState("");
  const [commentMsg, setCommentMsg] = useState("");
  const [commentFile, setCommentFile] = useState(null);
  const [commentStatus, setCommentStatus] = useState("");
  const [postingComment, setPostingComment] = useState(false);

  // Portrait cursor aura
  const [auraPos, setAuraPos] = useState({ x: 50, y: 50, active: false });

  // Hidden admin trigger: 5 clicks on footer brand OR Ctrl+Shift+A
  const brandClicksRef = useRef({ count: 0, timer: null });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved) setDark(saved === "d");
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  // Refresh data silently on mount so edits from /admin reflect immediately
  useEffect(() => {
    fetch("/api/portfolio", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((fresh) => {
        if (fresh?.profile) {
          setData(fresh);
          if (Array.isArray(fresh.comments)) setComments(fresh.comments);
        }
      })
      .catch(() => {});
  }, []);

  // Hidden keyboard shortcut: Ctrl + Shift + A -> /admin
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === "A" || e.key === "a")) {
        e.preventDefault();
        router.push("/admin");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  // Active nav tracking via scroll
  useEffect(() => {
    const ids = NAV_ITEMS.map((n) => n.id);
    const onScroll = () => {
      const y = window.scrollY + 180;
      let current = "home";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) current = id;
      }
      setActiveNav(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    try {
      localStorage.setItem("theme", next ? "d" : "l");
    } catch {}
  };

  const jumpToPortfolioTab = (tabId) => {
    setActiveTab(tabId);
    const el = document.getElementById("portfolio");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleSecretBrandClick = () => {
    const state = brandClicksRef.current;
    state.count += 1;
    clearTimeout(state.timer);
    if (state.count >= 5) {
      state.count = 0;
      router.push("/admin");
      return;
    }
    state.timer = setTimeout(() => {
      state.count = 0;
    }, 1800);
  };

  async function handleContactSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (
      !String(fields.name || "").trim() ||
      !/^\S+@\S+\.\S+$/.test(String(fields.email || "")) ||
      !String(fields.message || "").trim()
    ) {
      setContactStatus("Please fill in your name, a valid email, and a message.");
      return;
    }

    const emailTo = data?.profile?.email || "rommarsamonte08@gmail.com";
    const openMailApp = () => {
      window.location.href = `mailto:${emailTo}?subject=${encodeURIComponent(
        "Portfolio message from " + fields.name
      )}&body=${encodeURIComponent(
        fields.message + "\n\n" + fields.name + " (" + fields.email + ")"
      )}`;
      setContactStatus("Opening your email app to send...");
    };

    if (!WEB3KEY) {
      openMailApp();
      return;
    }

    setSendingContact(true);
    setContactStatus("Sending...");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3KEY,
          name: fields.name,
          email: fields.email,
          message: fields.message,
          subject: "Portfolio message from " + fields.name,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error("Failed");
      setContactStatus("Message sent. Thank you!");
      form.reset();
    } catch {
      openMailApp();
    } finally {
      setSendingContact(false);
    }
  }

  async function handleCommentSubmit(e) {
    e.preventDefault();
    if (!commentName.trim() || !commentMsg.trim()) {
      setCommentStatus("Please enter your name and comment.");
      return;
    }
    setPostingComment(true);
    setCommentStatus("Posting...");
    try {
      const fd = new FormData();
      fd.append("name", commentName.trim());
      fd.append("message", commentMsg.trim());
      if (commentFile) fd.append("avatar", commentFile);

      const res = await fetch("/api/comments", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not post comment.");
      setComments(json.comments || []);
      setCommentName("");
      setCommentMsg("");
      setCommentFile(null);
      setCommentStatus("Comment posted!");
    } catch (err) {
      setCommentStatus(err.message || "Failed to post comment.");
    } finally {
      setPostingComment(false);
    }
  }

  const profile = data?.profile || {};
  const education = data?.education || [];
  const experience = data?.experience || [];
  const projects = data?.projects || [];
  const certificates = data?.certificates || [];
  const achievements = data?.achievements || [];
  const tracks = data?.tracks || [];
  const socials = profile?.socials || [];

  return (
    <div className="relative min-h-screen">
      <Preloader />
      <CosmicBackground dark={dark} />

      {/* Floating Glass Pill Navbar */}
      <nav
        aria-label="Primary Navigation"
        className="fixed left-1/2 -translate-x-1/2 z-50 glass-card !rounded-full px-1.5 py-1.5 flex items-center gap-0.5 sm:gap-1 w-max max-w-[calc(100vw-1rem)]"
        style={{ top: "calc(env(safe-area-inset-top, 0px) + 12px)" }}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeNav === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setActiveNav(item.id)}
              className={`relative px-2.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-sm font-medium transition whitespace-nowrap ${
                isActive ? "text-white" : "text-[var(--mut)] hover:text-[var(--fg)]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  className="absolute inset-0 rounded-full bg-slate-800/90 border border-blue-400/30 shadow-[0_0_20px_-4px_rgba(59,130,246,0.55)]"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </a>
          );
        })}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle dark and light mode"
          className="w-9 h-9 rounded-full grid place-items-center text-[var(--mut)] hover:text-[var(--fg)] hover:bg-white/5 transition shrink-0 cursor-pointer"
        >
          {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </nav>

      {/* HERO SECTION */}
      <header
        id="home"
        className="min-h-screen max-w-7xl mx-auto px-5 sm:px-8 pt-28 pb-16 grid lg:grid-cols-12 gap-10 items-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          className="lg:col-span-7 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-blue-500/25 bg-blue-500/10 text-xs font-mono-code text-blue-400">
            <MapPin className="w-3.5 h-3.5" />
            <span>{profile.location || "Daet, Camarines Norte, Philippines"}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl xl:text-[68px] font-extrabold tracking-tight leading-[1.03]">
            <span className="hero-gradient">
              {profile.greeting || "Welcome to"}
            </span>
            <br />
            <span className="text-[var(--fg)]">
              {profile.heroTitle || "My Portfolio"}
            </span>
          </h1>

          <Typewriter phrases={profile.typewriterRoles} />

          <p className="text-sm sm:text-base text-[var(--mut)] leading-relaxed max-w-xl">
            {profile.heroBio}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a href="#portfolio" className="btn-primary">
              <span>View Projects</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a href="#contact" className="btn-secondary">
              <span>Contact Me</span>
              <Send className="w-3.5 h-3.5" />
            </a>
            <a
              href={profile.resume || "/Rommar_Samonte_Resume.pdf"}
              download="Rommar_Samonte_Resume.pdf"
              className="btn-secondary"
            >
              <FileDown className="w-4 h-4 text-blue-400" />
              <span>Get Resume</span>
            </a>
          </div>

          {/* FIND ME row */}
          <div className="pt-4 flex flex-wrap items-center gap-3">
            <span className="text-[11px] font-mono-code uppercase tracking-[0.22em] text-[var(--mut)] mr-1">
              Find Me
            </span>
            {socials.map((s) => (
              <a
                key={s.id || s.platform}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`${s.platform}: ${s.handle}`}
                className="w-9 h-9 rounded-xl border border-[var(--line)] bg-[var(--bg-elevated)] grid place-items-center text-[var(--mut)] hover:text-blue-400 hover:border-blue-400/50 transition"
              >
                <SocialGlyph platform={s.platform} />
              </a>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="lg:col-span-5"
        >
          <LanyardCard profile={profile} />
        </motion.div>
      </header>

      {/* ABOUT ME SECTION */}
      <section
        id="about"
        className="max-w-7xl mx-auto px-5 sm:px-8 py-20 md:py-28 space-y-20"
      >
        <div>
          <div className="text-center mb-14">
            <p className="text-xs font-mono-code uppercase tracking-[0.28em] text-blue-400 mb-3">
              Introduction
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
              About Me
            </h2>
          </div>

          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Intro */}
            <div className="lg:col-span-4 space-y-5 text-center lg:text-left">
              <h3 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight">
                <span className="hero-gradient">Hi, I&apos;m</span>
                <br />
                <span>{profile.name || "Rommar Talento Samonte"}</span>
              </h3>
              <div className="flex flex-wrap justify-center lg:justify-start gap-3">
                <a href="#contact" className="btn-primary !px-5 !py-2.5 text-xs sm:text-sm">
                  <Mail className="w-4 h-4" />
                  <span>Contact Me</span>
                </a>
                <a
                  href={profile.resume || "/Rommar_Samonte_Resume.pdf"}
                  download="Rommar_Samonte_Resume.pdf"
                  className="btn-secondary !px-4 !py-2.5 text-xs sm:text-sm"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Resume</span>
                </a>
              </div>
            </div>

            {/* Center Cutout Portrait with Interactive Hover Aura */}
            <div className="lg:col-span-4 flex justify-center">
              <div
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setAuraPos({
                    x: ((e.clientX - r.left) / r.width) * 100,
                    y: ((e.clientY - r.top) / r.height) * 100,
                    active: true,
                  });
                }}
                onPointerLeave={() =>
                  setAuraPos((p) => ({ ...p, active: false }))
                }
                className="relative w-64 sm:w-72 rounded-3xl overflow-hidden group"
              >
                <div
                  className="absolute inset-4 rounded-full blur-3xl opacity-55 transition-opacity duration-300"
                  style={{
                    background: auraPos.active
                      ? "radial-gradient(circle, rgba(239,68,68,0.45), rgba(59,130,246,0.45) 60%, transparent 75%)"
                      : "radial-gradient(circle, rgba(59,130,246,0.45), transparent 72%)",
                  }}
                />
                {/* Interactive cursor-follow web/grid aura on hover */}
                <div
                  className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300 mix-blend-screen"
                  style={{
                    opacity: auraPos.active ? 0.85 : 0,
                    background: `radial-gradient(110px circle at ${auraPos.x}% ${auraPos.y}%, rgba(239,68,68,0.5), rgba(59,130,246,0.22) 55%, transparent 75%)`,
                  }}
                />
                <img
                  src={profile.pfp || "/images/pfp.png"}
                  alt={profile.name || "Rommar Talento Samonte"}
                  className="relative z-10 w-full block object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(#000 84%, transparent 100%)",
                    maskImage: "linear-gradient(#000 84%, transparent 100%)",
                  }}
                />
              </div>
            </div>

            {/* Right Bio Paragraphs */}
            <div className="lg:col-span-4 space-y-4 text-center lg:text-left">
              <p className="text-sm sm:text-[15px] text-[var(--mut)] leading-relaxed">
                {profile.aboutParagraph1}
              </p>
              <p className="text-sm sm:text-[15px] text-[var(--mut)] leading-relaxed">
                {profile.aboutParagraph2}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => jumpToPortfolioTab("projects")}
                  className="btn-secondary !px-5 !py-2.5 text-xs sm:text-sm"
                >
                  <Code2 className="w-4 h-4 text-blue-400" />
                  <span>View Projects</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Education & Experience Columns */}
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-display text-2xl font-bold flex items-center gap-2.5">
              <GraduationCap className="w-6 h-6 text-blue-400" />
              <span>Education</span>
            </h3>
            <div className="grid sm:grid-cols-2 gap-3.5">
              {education.map((edu) => (
                <div
                  key={edu.id || edu.school}
                  onPointerMove={glowPointer}
                  className="glass-card p-4 flex items-center gap-3.5"
                >
                  <div className="w-12 h-12 rounded-xl bg-white p-1 shrink-0 overflow-hidden">
                    <img
                      src={edu.logo || "/images/ucn-logo.jpg"}
                      alt={edu.school}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">
                      {edu.school}
                    </div>
                    <div className="text-xs text-[var(--mut)] line-clamp-2">
                      {edu.program}
                    </div>
                    <div className="text-[11px] font-mono-code text-blue-400 mt-1">
                      {edu.period}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h3 className="font-display text-2xl font-bold flex items-center gap-2.5">
              <Briefcase className="w-6 h-6 text-blue-400" />
              <span>Experience</span>
            </h3>
            <div className="space-y-3.5">
              {experience.map((exp) => (
                <div
                  key={exp.id || exp.organization}
                  onPointerMove={glowPointer}
                  className="glass-card p-4 flex items-center gap-3.5"
                >
                  <div className="w-12 h-12 rounded-xl bg-white p-1 shrink-0 overflow-hidden">
                    <img
                      src={exp.logo || "/images/ucn-logo.jpg"}
                      alt={exp.organization}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">
                      {exp.organization}
                    </div>
                    <div className="text-xs text-[var(--mut)] truncate">
                      {exp.role}
                    </div>
                    <div className="text-[11px] font-mono-code text-blue-400 mt-1">
                      {exp.period}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3 Wide Stats Cards (Projects, Certificates, Awards) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: "PROJECTS",
              sub: "Works created",
              count: projects.length,
              Icon: Code2,
              tab: "projects",
            },
            {
              label: "CERTIFICATES",
              sub: "Validated skills",
              count: certificates.length,
              Icon: Award,
              tab: "certificates",
            },
            {
              label: "AWARDS",
              sub: "Milestones earned",
              count: achievements.length,
              Icon: Trophy,
              tab: "achievements",
            },
          ].map(({ label, sub, count, Icon, tab }) => (
            <button
              key={label}
              type="button"
              onPointerMove={glowPointer}
              onClick={() => jumpToPortfolioTab(tab)}
              className="glass-card p-6 text-left hover:-translate-y-1 transition cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <span className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/25 grid place-items-center text-blue-400">
                  <Icon className="w-5 h-5" />
                </span>
                <span className="font-display text-4xl font-extrabold tabular-nums">
                  {count}
                </span>
              </div>
              <div className="mt-5">
                <div className="text-xs font-mono-code tracking-[0.2em] font-semibold text-blue-400">
                  {label}
                </div>
                <div className="text-xs text-[var(--mut)] mt-0.5">{sub}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Music / Spotify Card */}
        <SpotifyCard profile={profile} tracks={tracks} />
      </section>

      {/* PORTFOLIO SECTION */}
      <PortfolioSection
        data={data}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* CONTACT & COMMENTS SECTION */}
      <section
        id="contact"
        className="max-w-7xl mx-auto px-5 sm:px-8 py-20 md:py-28"
      >
        <div className="text-center mb-12">
          <p className="text-xs font-mono-code uppercase tracking-[0.28em] text-blue-400 mb-3">
            Connect
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
            Contact Me
          </h2>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left: Contact Form + Find Me Card */}
          <div className="lg:col-span-5 space-y-6">
            <div onPointerMove={glowPointer} className="glass-card p-6 sm:p-8">
              <h3 className="font-display text-2xl font-bold text-blue-400">
                Get in Touch
              </h3>
              <p className="text-xs sm:text-sm text-[var(--mut)] mt-1 mb-6">
                Have something to discuss or collaborate on? Send a message
                anytime.
              </p>

              <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-[var(--mut)] mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-400" /> Name
                  </label>
                  <input
                    name="name"
                    required
                    placeholder="Your Name"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--mut)] mb-1.5 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-blue-400" /> Email
                  </label>
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="your@email.com"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--mut)] mb-1.5 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-blue-400" />{" "}
                    Message
                  </label>
                  <textarea
                    name="message"
                    rows={4}
                    required
                    placeholder="Write your message..."
                    className="field-input resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sendingContact}
                  className="btn-primary w-full justify-center"
                >
                  <Send className="w-4 h-4" />
                  <span>{sendingContact ? "Sending..." : "Send Message"}</span>
                </button>
                {contactStatus && (
                  <p className="text-xs text-blue-400 text-center" aria-live="polite">
                    {contactStatus}
                  </p>
                )}
              </form>
            </div>

            {/* FIND ME Card */}
            <div onPointerMove={glowPointer} className="glass-card p-6">
              <div className="text-xs font-mono-code uppercase tracking-[0.22em] text-blue-400 mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-400" />
                Find Me
              </div>
              <div className="space-y-2.5">
                {socials.map((s) => (
                  <a
                    key={s.id || s.platform}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl border border-[var(--line)] hover:border-blue-400/45 hover:bg-blue-500/5 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 grid place-items-center shrink-0">
                        <SocialGlyph platform={s.platform} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">{s.platform}</div>
                        <div className="text-xs text-[var(--mut)] truncate">
                          {s.handle}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[var(--mut)] shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live Comments Card */}
          <div className="lg:col-span-7">
            <div onPointerMove={glowPointer} className="glass-card p-6 sm:p-8">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[var(--line)]">
                <h3 className="font-display text-xl font-bold flex items-center gap-2.5">
                  <MessageSquare className="w-5 h-5 text-blue-400" />
                  <span>Comments ({comments.length})</span>
                </h3>
              </div>

              <form onSubmit={handleCommentSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-[var(--mut)] mb-1.5 block">
                    Name
                  </label>
                  <input
                    value={commentName}
                    onChange={(e) => setCommentName(e.target.value)}
                    placeholder="Enter your name"
                    className="field-input"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[var(--mut)] mb-1.5 block">
                    Comment
                  </label>
                  <textarea
                    rows={3}
                    value={commentMsg}
                    onChange={(e) => setCommentMsg(e.target.value)}
                    placeholder="Write your comment here..."
                    className="field-input resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[var(--mut)] mb-1.5 block">
                    Profile Photo (optional)
                  </label>
                  <label className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border border-dashed border-[var(--line)] hover:border-blue-400/60 bg-blue-500/5 text-xs sm:text-sm cursor-pointer transition">
                    <ImagePlus className="w-4 h-4 text-blue-400" />
                    <span>
                      {commentFile ? commentFile.name : "Choose Profile Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        setCommentFile(e.target.files?.[0] || null)
                      }
                    />
                  </label>
                  <p className="text-[11px] text-[var(--mut)] text-center mt-1.5">
                    Max file size 5 MB
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={postingComment}
                  className="btn-primary w-full justify-center"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {postingComment ? "Posting..." : "Post Comment"}
                  </span>
                </button>

                {commentStatus && (
                  <p className="text-xs text-blue-400 text-center">
                    {commentStatus}
                  </p>
                )}
              </form>

              {/* Comments Feed */}
              <div className="mt-8 pt-6 border-t border-[var(--line)] space-y-3 max-h-96 overflow-y-auto pr-1">
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl bg-blue-500/5 border border-[var(--line)] flex items-start gap-3.5"
                  >
                    {c.avatar ? (
                      <img
                        src={c.avatar}
                        alt={c.name}
                        className="w-10 h-10 rounded-full object-cover border border-blue-400/30 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-blue-600/20 border border-blue-400/30 text-blue-300 font-bold text-sm grid place-items-center shrink-0">
                        {(c.name || "V").slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm truncate">
                          {c.name}
                        </span>
                        <span className="text-[11px] text-[var(--mut)] shrink-0">
                          {c.createdAt
                            ? new Date(c.createdAt).toLocaleDateString()
                            : ""}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--mut)] mt-1 leading-relaxed">
                        {c.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[var(--line)] bg-[var(--bg-elevated)] backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 grid sm:grid-cols-3 gap-8 items-start">
          <div>
            <button
              type="button"
              onClick={handleSecretBrandClick}
              className="font-mono-code font-bold text-lg text-[var(--fg)] flex items-center gap-1.5 cursor-default select-none"
              title="Rommar.dev"
            >
              <span className="text-blue-400">&gt;_</span>
              <span>{profile.brand || "Rommar.dev"}</span>
            </button>
            <p className="text-xs text-[var(--mut)] mt-3 max-w-xs leading-relaxed">
              Building clean back-end systems and modern interactive web
              experiences.
            </p>
          </div>

          <div>
            <div className="text-xs font-mono-code uppercase tracking-widest text-[var(--mut)] mb-3">
              Navigation
            </div>
            <ul className="space-y-2 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="text-[var(--mut)] hover:text-blue-400 transition"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-6">
            <div>
              <div className="text-xs font-mono-code uppercase tracking-widest text-[var(--mut)] mb-3">
                Connect
              </div>
              <div className="flex flex-wrap gap-2.5">
                {socials.map((s) => (
                  <a
                    key={s.id || s.platform}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.platform}
                    className="w-9 h-9 rounded-xl border border-[var(--line)] grid place-items-center text-[var(--mut)] hover:text-blue-400 hover:border-blue-400/50 transition"
                  >
                    <SocialGlyph platform={s.platform} />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <a
                href="#home"
                className="btn-secondary !px-4 !py-2 text-xs inline-flex items-center gap-1.5"
              >
                <span>Back to Top</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
