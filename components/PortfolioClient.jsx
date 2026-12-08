"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  FileDown,
  ImagePlus,
  Mail,
  MessageSquare,
  Paperclip,
  Send,
  Share2,
  User,
  X,
} from "lucide-react";
import Preloader from "./Preloader";
import ParticlePortrait from "./ParticlePortrait";
import DottedGlobe from "./DottedGlobe";
import EditorialChrome from "./EditorialChrome";
import PortfolioSection from "./PortfolioSection";
import MottoSection from "./MottoSection";
import SpotifyCard from "./SpotifyCard";

const WEB3KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_KEY ||
  "d7d9380b-13c5-4334-aa0e-18b4667702b1";

function SocialGlyph({ platform }) {
  const p = (platform || "").toLowerCase();
  if (p.includes("instagram")) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.5 6.5h.01" />
      </svg>
    );
  }
  if (p.includes("github")) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
    );
  }
  if (p.includes("facebook")) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }
  return <Share2 className="w-4 h-4" />;
}

export default function PortfolioClient({ initialData }) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("projects");
  const [themeMode, setThemeMode] = useState("auto"); // "auto" | "dark" | "light"
  const [activeChapter, setActiveChapter] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeTimelineIdx, setActiveTimelineIdx] = useState(0);
  const [localTimePHT, setLocalTimePHT] = useState("");

  // Contact form
  const [contactFile, setContactFile] = useState(null);
  const [contactStatus, setContactStatus] = useState("");
  const [sendingContact, setSendingContact] = useState(false);

  // Comments
  const [comments, setComments] = useState(initialData?.comments || []);
  const [commentName, setCommentName] = useState("");
  const [commentMsg, setCommentMsg] = useState("");
  const [commentFile, setCommentFile] = useState(null);
  const [commentStatus, setCommentStatus] = useState("");
  const [postingComment, setPostingComment] = useState(false);

  // Secret admin trigger: 5 clicks on brand in footer OR Ctrl+Shift+A
  const brandClicksRef = useRef({ count: 0, timer: null });

  // Live PHT clock for footer
  useEffect(() => {
    const tick = () => {
      try {
        setLocalTimePHT(
          new Intl.DateTimeFormat("en-US", {
            timeZone: "Asia/Manila",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }).format(new Date()) + " PHT"
        );
      } catch {
        setLocalTimePHT("GMT+8");
      }
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  // Refresh portfolio data on mount & merge any locally cached comments
  useEffect(() => {
    const mergeLocal = (serverComments) => {
      try {
        const localRaw = localStorage.getItem("rommar_portfolio_comments");
        const localList = localRaw ? JSON.parse(localRaw) : [];
        if (!Array.isArray(localList) || !localList.length) return serverComments;
        const ids = new Set(serverComments.map((c) => c.id));
        return [...localList.filter((c) => !ids.has(c.id)), ...serverComments];
      } catch {
        return serverComments;
      }
    };

    setComments((prev) => mergeLocal(prev));

    fetch("/api/portfolio", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((fresh) => {
        if (fresh?.profile) {
          setData(fresh);
          if (Array.isArray(fresh.comments)) {
            setComments(mergeLocal(fresh.comments));
          }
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

  // Dynamic dark/light scroll theme morphing + chapter breadcrumb + scroll rail
  useEffect(() => {
    const applyTheme = (mode) => {
      document.documentElement.setAttribute("data-theme", mode);
      document.documentElement.classList.toggle("dark", mode === "dark");
    };

    if (themeMode !== "auto") {
      applyTheme(themeMode);
    }

    const onScroll = () => {
      const docH =
        document.documentElement.scrollHeight - window.innerHeight || 1;
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / docH)));

      const probeY = window.innerHeight * 0.42;
      const sections = document.querySelectorAll("[data-band]");
      let currentBand = "dark";
      let currentChapter = "";

      sections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY * 0.25) {
          currentBand = sec.getAttribute("data-band") || "dark";
          currentChapter = sec.getAttribute("data-chapter") || "";
        }
      });

      setActiveChapter(currentChapter);
      if (themeMode === "auto") {
        applyTheme(currentBand);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [themeMode]);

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

  const jumpToPortfolioTab = (tabId) => {
    setActiveTab(tabId);
    const el = document.getElementById("portfolio");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToMottoCode = () => {
    const el = document.getElementById("motto-anchor");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  function compressAvatarToDataUrl(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onerror = () => resolve("");
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve("");
        img.onload = () => {
          const maxSide = 160;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) return resolve("");
          ctx.drawImage(img, 0, 0, w, h);
          try {
            resolve(canvas.toDataURL("image/jpeg", 0.78));
          } catch {
            resolve("");
          }
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }

  async function handleContactSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const senderName = String(fields.name || "").trim();
    const senderEmail = String(fields.email || "").trim();
    const senderMsg = String(fields.message || "").trim();

    if (!senderName || !/^\S+@\S+\.\S+$/.test(senderEmail) || !senderMsg) {
      setContactStatus("Please fill in your name, a valid email, and a message.");
      return;
    }

    const emailTo = data?.profile?.email || "rommarsamonte08@gmail.com";
    const openGmail = () => {
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        emailTo
      )}&su=${encodeURIComponent("Portfolio message from " + senderName)}&body=${encodeURIComponent(
        senderMsg + "\n\nFrom: " + senderName + " (" + senderEmail + ")"
      )}`;
      window.open(gmailUrl, "_blank", "noopener,noreferrer");
      setContactStatus("Opening Gmail to send your message...");
    };

    if (!WEB3KEY) {
      openGmail();
      return;
    }

    setSendingContact(true);
    setContactStatus("Sending...");
    try {
      let sent = false;

      if (contactFile) {
        const fd = new FormData();
        fd.append("access_key", WEB3KEY);
        fd.append("name", senderName);
        fd.append("email", senderEmail);
        fd.append("message", senderMsg);
        fd.append("subject", "Portfolio message from " + senderName);
        fd.append("attachment", contactFile);

        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: fd,
        });
        const json = await res.json();
        if (json.success) {
          sent = true;
        }
      }

      if (!sent) {
        const fileNote = contactFile
          ? `\n\n[Attached file: ${contactFile.name} (${Math.max(
              1,
              Math.round(contactFile.size / 1024)
            )} KB)]`
          : "";
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: WEB3KEY,
            name: senderName,
            email: senderEmail,
            message: senderMsg + fileNote,
            subject: "Portfolio message from " + senderName,
          }),
        });
        const json = await res.json();
        if (!json.success) throw new Error("Failed");
      }

      setContactStatus("Message sent. Thank you!");
      setContactFile(null);
      form.reset();
    } catch {
      openGmail();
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
    if (commentFile && commentFile.size > 5 * 1024 * 1024) {
      setCommentStatus("Profile photo must be 5 MB or smaller.");
      return;
    }

    setPostingComment(true);
    setCommentStatus("Posting...");
    try {
      let avatarDataUrl = "";
      if (commentFile) {
        avatarDataUrl = await compressAvatarToDataUrl(commentFile);
      }

      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: commentName.trim(),
          message: commentMsg.trim(),
          avatarDataUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not post comment.");

      const posted = json.comment;
      const serverList = Array.isArray(json.comments) ? json.comments : [];
      setComments((prev) => {
        const merged = serverList.length ? serverList : [posted, ...prev];
        try {
          const existingLocal = JSON.parse(
            localStorage.getItem("rommar_portfolio_comments") || "[]"
          );
          const nextLocal = [
            posted,
            ...(Array.isArray(existingLocal) ? existingLocal : []).filter(
              (c) => c.id !== posted.id
            ),
          ].slice(0, 30);
          localStorage.setItem(
            "rommar_portfolio_comments",
            JSON.stringify(nextLocal)
          );
        } catch {}
        return merged;
      });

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
  const techStack = data?.techStack || [];
  const tracks = data?.tracks || [];
  const socials = profile?.socials || [];

  // Unified timeline entries (Education + Experience) for sticky-year layout
  const timelineItems = [
    ...education.map((e) => ({
      id: e.id || e.school,
      yearLabel: (e.period || "").split("-")[0].trim() || "EDU",
      period: e.period || "",
      title: e.school,
      subtitle: e.program,
      kind: "Education",
      logo: e.logo,
    })),
    ...experience.map((ex) => ({
      id: ex.id || ex.organization,
      yearLabel: ex.period || "Now",
      period: ex.period || "",
      title: ex.organization,
      subtitle: ex.role,
      kind: "Experience",
      logo: ex.logo,
    })),
  ];

  const activeTimeline = timelineItems[activeTimelineIdx] || timelineItems[0];
  const marqueeItems = (profile.typewriterRoles?.length
    ? profile.typewriterRoles
    : [
        "Aspiring Back End Developer",
        "BSIT Student @ UCN",
        "Java & Web Enthusiast",
        "Building Clean Systems",
      ]
  ).concat(techStack.map((t) => t.name));

  return (
    <div className="relative min-h-screen">
      <Preloader />
      <EditorialChrome
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        socials={socials}
        onOpenCode={scrollToMottoCode}
        locationLabel="Daet, PH"
      />

      {/* ==================== HERO (DARK) ==================== */}
      <header
        id="home"
        data-band="dark"
        data-chapter=""
        className="relative min-h-screen flex flex-col justify-between max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 pb-20"
      >
        {/* Editorial Single-Row Top Navbar (80px) */}
        <div className="h-20 flex items-center justify-between gap-4 border-b border-[var(--line)]/60">
          <a
            href="#home"
            className="text-sm font-medium flex items-center gap-2 shrink-0"
          >
            <span>{profile.name || "Rommar Samonte"}</span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--fg)]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--fg)]/45" />
            </span>
          </a>

          <div className="hidden xl:block text-xs text-[var(--fg-muted)]">
            {profile.role || "Aspiring Back End Developer"} · BSIT
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs text-[var(--fg-muted)]">
            <span className="w-2 h-2 rounded-full bg-[#3ddc84] animate-pulse" />
            <span>Open for collaboration</span>
          </div>

          <div className="flex items-center gap-5 sm:gap-7">
            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center gap-6 text-sm text-[var(--fg-muted)]"
            >
              <a href="#about" className="hover:text-[var(--fg)] transition">
                About
              </a>
              <a href="#portfolio" className="hover:text-[var(--fg)] transition">
                Work
              </a>
              <a href="#contact" className="hover:text-[var(--fg)] transition">
                Contact
              </a>
            </nav>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="btn-outline-editorial !px-4 !py-1.5 text-xs sm:text-sm"
            >
              <span>Menu</span>
              <span className="inline-flex gap-1">
                <span className="w-1 h-1 rounded-full bg-current" />
                <span className="w-1 h-1 rounded-full bg-current" />
              </span>
            </button>
          </div>
        </div>

        {/* Hero 3-Zone Editorial Composition */}
        <div className="my-auto py-10 lg:py-6 grid lg:grid-cols-12 gap-8 lg:gap-4 items-center">
          {/* Left: Dotted Globe + Live Local Time */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-3 order-3 lg:order-1 flex justify-start"
          >
            <DottedGlobe location="Daet, PH" />
          </motion.div>

          {/* Center: Interactive Monochrome Particle Portrait */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85 }}
            className="lg:col-span-5 order-1 lg:order-2 flex justify-center"
          >
            <ParticlePortrait src={profile.pfp || "/images/pfp.png"} />
          </motion.div>

          {/* Right: Editorial Light Display Headline + CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15 }}
            className="lg:col-span-4 order-2 lg:order-3 space-y-5"
          >
            <ArrowDownRight className="w-6 h-6 text-[var(--fg-muted)]" />

            <h1 className="font-display text-4xl sm:text-5xl xl:text-[54px] font-light tracking-[-0.035em] leading-[1.06]">
              {profile.role || "Aspiring Back End Developer"}.
            </h1>

            <p className="text-sm text-[var(--fg-muted)] leading-relaxed max-w-sm">
              {profile.heroBio}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a href="#contact" className="btn-editorial">
                <span>Let&apos;s talk</span>
              </a>
              <a href="#portfolio" className="t-link">
                <span>See the work</span>
                <ArrowDownRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="pt-1">
              <a
                href={profile.resume || "/Rommar_Samonte_Resume.pdf"}
                download="Rommar_Samonte_Resume.pdf"
                className="inline-flex items-center gap-2 text-xs font-mono-code text-[var(--fg-muted)] hover:text-[var(--fg)] transition"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Download Resume (PDF)</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Subtle Bottom Editorial Marquee */}
        <div className="overflow-hidden border-t border-[var(--line)]/60 pt-4">
          <div className="marquee-track gap-8 text-xs font-mono-code uppercase tracking-[0.2em] text-[var(--fg-faint)]">
            {[...marqueeItems, ...marqueeItems].map((item, i) => (
              <span key={i} className="inline-flex items-center gap-8">
                <span>{item}</span>
                <span className="w-1 h-1 rounded-full bg-[var(--fg)]" />
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* ==================== (01) ABOUT ME (LIGHT) ==================== */}
      <section
        id="about"
        data-band="light"
        data-chapter="(01) About me"
        className="max-w-[1360px] mx-auto px-5 sm:px-10 lg:px-16 py-24 sm:py-36"
      >
        <div className="editorial-divider mb-6">
          <span
            className="absolute -top-1 w-2 h-2 rounded-full bg-[var(--fg)] transition-all duration-300"
            style={{ left: `${Math.min(96, Math.max(4, scrollProgress * 220))}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-14">
          <div className="flex items-center gap-6">
            <span className="text-xs font-mono-code text-[var(--fg-muted)]">
              (01)
            </span>
            <span className="section-label">About Me</span>
          </div>
          <span className="text-xs text-[var(--fg-muted)]">
            {profile.location || "Daet, Camarines Norte, Philippines"}
          </span>
        </div>

        {/* Giant Editorial Light + Bold Mixed Statement */}
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-8 space-y-6">
            <p className="font-display text-2xl sm:text-4xl lg:text-[42px] font-light tracking-[-0.025em] leading-[1.18]">
              Hi, I&apos;m{" "}
              <strong className="font-bold">
                {profile.name || "Rommar Talento Samonte"}
              </strong>
              . {profile.aboutParagraph1}
            </p>
            <p className="text-base sm:text-lg text-[var(--fg-muted)] leading-relaxed max-w-2xl">
              {profile.aboutParagraph2}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <a
                href={profile.resume || "/Rommar_Samonte_Resume.pdf"}
                download="Rommar_Samonte_Resume.pdf"
                className="btn-editorial"
              >
                <FileDown className="w-4 h-4" />
                <span>Get Resume</span>
              </a>
              <button
                type="button"
                onClick={() => jumpToPortfolioTab("projects")}
                className="btn-outline-editorial"
              >
                <span>Explore Portfolio</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Portrait Card + Rotating Dotted Seal */}
          <div className="lg:col-span-4 flex flex-col items-center lg:items-end gap-6">
            <div className="relative w-56 sm:w-64 rounded-2xl overflow-hidden border border-[var(--line)] bg-[var(--surface)] p-3">
              <img
                src={profile.pfp || "/images/pfp.png"}
                alt={profile.name || "Rommar Talento Samonte"}
                className="w-full aspect-[4/5] object-cover object-top rounded-xl"
              />
              <div className="mt-3 flex items-center justify-between text-[11px] font-mono-code text-[var(--fg-muted)]">
                <span>{profile.lanyardTag || "BSIT • BACK END DEV"}</span>
                <span className="text-[var(--fg)]">●</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Column Editorial Metrics Grid */}
        <div className="mt-20 pt-12 border-t border-[var(--line)] grid grid-cols-1 sm:grid-cols-3 gap-8">
          {[
            {
              value: projects.length,
              label: "Projects",
              sub: "Works built & in progress",
              tab: "projects",
            },
            {
              value: certificates.length,
              label: "Certificates",
              sub: "Validated programming skills",
              tab: "certificates",
            },
            {
              value: achievements.length,
              label: "Awards",
              sub: "Academic milestones earned",
              tab: "achievements",
            },
          ].map((stat) => (
            <button
              key={stat.label}
              type="button"
              onClick={() => jumpToPortfolioTab(stat.tab)}
              className="group text-left space-y-2 cursor-pointer"
            >
              <div className="font-display text-5xl sm:text-6xl font-bold tracking-[-0.04em] group-hover:text-[var(--fg)] transition tabular-nums">
                {stat.value}
              </div>
              <div className="section-label text-[var(--fg)]">{stat.label}</div>
              <div className="text-xs text-[var(--fg-muted)]">{stat.sub}</div>
            </button>
          ))}
        </div>
      </section>

      {/* ==================== (02) EDUCATION & EXPERIENCE STICKY TIMELINE (DARK) ==================== */}
      <section
        id="experience"
        data-band="dark"
        data-chapter="(02) Journey"
        className="max-w-[1360px] mx-auto px-5 sm:px-10 lg:px-16 py-24 sm:py-32"
      >
        <div className="editorial-divider mb-6" />
        <div className="flex flex-wrap items-center justify-between gap-4 mb-16">
          <div className="flex items-center gap-6">
            <span className="text-xs font-mono-code text-[var(--fg-muted)]">
              (02)
            </span>
            <span className="section-label">Education &amp; Experience</span>
          </div>
          <span className="text-xs text-[var(--fg-muted)]">
            Academic path &amp; developer milestones
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky Oversized Year Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-2">
            <div className="font-display text-6xl sm:text-8xl xl:text-[112px] font-bold tracking-[-0.05em] leading-none">
              {activeTimeline?.yearLabel || "2026"}
            </div>
            <p className="text-sm text-[var(--fg-muted)]">
              {activeTimeline?.kind || "Education"} · Step{" "}
              {activeTimelineIdx + 1} of {timelineItems.length}
            </p>
          </div>

          {/* Vertical Hairline Spine + Roles/Schools */}
          <div className="lg:col-span-7 relative border-l border-[var(--line)] pl-6 sm:pl-10 space-y-10">
            {timelineItems.map((item, idx) => {
              const isActive = idx === activeTimelineIdx;
              return (
                <div
                  key={item.id}
                  onMouseEnter={() => setActiveTimelineIdx(idx)}
                  onClick={() => setActiveTimelineIdx(idx)}
                  className="relative group cursor-pointer"
                >
                  {/* Spine Node Dot */}
                  <span
                    className={`absolute -left-[29px] sm:-left-[45px] top-2 w-2.5 h-2.5 rounded-full border transition-all duration-300 ${
                      isActive
                        ? "bg-[var(--fg)] border-[var(--fg)]"
                        : "bg-[var(--canvas)] border-[var(--fg-faint)] group-hover:border-[var(--fg)]"
                    }`}
                  />

                  <div className="flex items-start gap-4">
                    {item.logo && (
                      <div className="w-11 h-11 rounded-xl bg-white p-1 shrink-0 overflow-hidden mt-1">
                        <img
                          src={item.logo}
                          alt={item.title}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono-code text-[var(--fg-muted)]">
                        <span>{item.period}</span>
                        <span className="text-[var(--fg)]">·</span>
                        <span>{item.kind}</span>
                      </div>
                      <h3
                        className={`font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] mt-1 transition ${
                          isActive
                            ? "text-[var(--fg)]"
                            : "text-[var(--fg-muted)] group-hover:text-[var(--fg)]"
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p className="text-sm text-[var(--fg-muted)] mt-1">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== (03) PORTFOLIO SECTION (DARK) ==================== */}
      <PortfolioSection
        data={data}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* ==================== MY MOTTO INTERLUDE (DARK) ==================== */}
      <div id="motto-anchor">
        <MottoSection
          techCount={techStack.length}
          projectCount={projects.length}
        />
      </div>

      {/* ==================== (04) AFTER HOURS / MUSIC (LIGHT) ==================== */}
      <section
        id="music"
        data-band="light"
        data-chapter="(04) After hours"
        className="max-w-[1360px] mx-auto px-5 sm:px-10 lg:px-16 py-24 sm:py-32"
      >
        <div className="editorial-divider mb-6" />
        <div className="flex flex-wrap items-center justify-between gap-4 mb-14">
          <div className="flex items-center gap-6">
            <span className="text-xs font-mono-code text-[var(--fg-muted)]">
              (04)
            </span>
            <span className="section-label">Off The Clock</span>
          </div>
          <span className="text-xs text-[var(--fg-muted)]">After hours</span>
        </div>

        <SpotifyCard profile={profile} tracks={tracks} />
      </section>

      {/* ==================== (05) CONTACT & GUESTBOOK (LIGHT) ==================== */}
      <section
        id="contact"
        data-band="light"
        data-chapter="(05) Contact"
        className="max-w-[1360px] mx-auto px-5 sm:px-10 lg:px-16 py-24 sm:py-32"
      >
        <div className="editorial-divider mb-6" />
        <div className="flex flex-wrap items-center justify-between gap-4 mb-14">
          <div className="flex items-center gap-6">
            <span className="text-xs font-mono-code text-[var(--fg-muted)]">
              (05)
            </span>
            <span className="section-label">Contact &amp; Comments</span>
          </div>
          <span className="text-xs text-[var(--fg-muted)]">
            Say hello or leave a note
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Left: Direct Contact Form + Social Links */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-tight">
                Ask me anything.
              </h2>
              <p className="text-sm text-[var(--fg-muted)] mt-3 leading-relaxed">
                Have a project idea, collaboration, or question? Send a direct
                message below or reach out via email.
              </p>
            </div>

            <form
              onSubmit={handleContactSubmit}
              noValidate
              className="space-y-4"
            >
              <div>
                <label className="text-xs font-medium text-[var(--fg-muted)] mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[var(--fg)]" /> Name
                </label>
                <input
                  name="name"
                  required
                  placeholder="Your name"
                  className="field-input"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--fg-muted)] mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[var(--fg)]" /> Email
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
                <label className="text-xs font-medium text-[var(--fg-muted)] mb-1.5 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[var(--fg)]" />{" "}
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

              <div>
                <label className="text-xs font-medium text-[var(--fg-muted)] mb-1.5 flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5 text-[var(--fg)]" /> File
                  (optional)
                </label>
                <div className="flex items-center gap-2">
                  <label className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-[var(--line)] hover:border-[var(--fg)] text-xs cursor-pointer transition truncate">
                    <Paperclip className="w-3.5 h-3.5 text-[var(--fg)] shrink-0" />
                    <span className="truncate">
                      {contactFile ? contactFile.name : "Attach a file (optional)"}
                    </span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) =>
                        setContactFile(e.target.files?.[0] || null)
                      }
                    />
                  </label>
                  {contactFile && (
                    <button
                      type="button"
                      onClick={() => setContactFile(null)}
                      aria-label="Remove attached file"
                      className="w-9 h-9 rounded-xl border border-[var(--line)] hover:border-[var(--fg)] grid place-items-center shrink-0 cursor-pointer transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={sendingContact}
                className="btn-editorial w-full"
              >
                <Send className="w-4 h-4" />
                <span>{sendingContact ? "Sending..." : "Send Message"}</span>
              </button>

              {contactStatus && (
                <p
                  className="text-xs text-[var(--fg)] text-center"
                  aria-live="polite"
                >
                  {contactStatus}
                </p>
              )}
            </form>

            {/* Social Links */}
            <div className="pt-4 border-t border-[var(--line)] space-y-2.5">
              <div className="section-label text-[var(--fg-muted)] mb-3">
                Find Me
              </div>
              {socials.map((s) => (
                <a
                  key={s.id || s.platform}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-2.5 border-b border-[var(--line)] hover:border-[var(--fg)] transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-[var(--fg)]">
                      <SocialGlyph platform={s.platform} />
                    </span>
                    <span className="text-sm font-medium">{s.platform}</span>
                    <span className="text-xs text-[var(--fg-muted)] truncate">
                      {s.handle}
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[var(--fg-muted)] shrink-0" />
                </a>
              ))}
            </div>
          </div>

          {/* Right: Comments Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface-elevated)] p-6 sm:p-8 shadow-xl">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[var(--line)]">
                <div>
                  <h3 className="font-display font-bold text-base">
                    Comments
                  </h3>
                  <p className="text-xs text-[var(--fg-muted)]">
                    Leave a comment or feedback
                  </p>
                </div>
              </div>

              <form onSubmit={handleCommentSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    value={commentName}
                    onChange={(e) => setCommentName(e.target.value)}
                    placeholder="Your name"
                    className="field-input"
                  />
                  <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-[var(--line)] hover:border-[var(--fg)] text-xs cursor-pointer transition truncate">
                    <ImagePlus className="w-4 h-4 text-[var(--fg)] shrink-0" />
                    <span className="truncate">
                      {commentFile ? commentFile.name : "Photo (optional)"}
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
                </div>

                <textarea
                  rows={3}
                  value={commentMsg}
                  onChange={(e) => setCommentMsg(e.target.value)}
                  placeholder="Write your comment here..."
                  className="field-input resize-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-[var(--fg-muted)]">
                    Max image size 5 MB
                  </span>
                  <button
                    type="submit"
                    disabled={postingComment}
                    className="btn-editorial !py-2.5 !px-5 text-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {postingComment ? "Posting..." : "Post Comment"}
                    </span>
                  </button>
                </div>

                {commentStatus && (
                  <p className="text-xs text-[var(--fg)]">{commentStatus}</p>
                )}
              </form>

              <div className="mt-8 pt-6 border-t border-[var(--line)] space-y-3 max-h-80 overflow-y-auto pr-1">
                {comments.length === 0 ? (
                  <p className="text-xs text-[var(--fg-muted)] text-center py-4">
                    No comments yet. Be the first to leave one!
                  </p>
                ) : (
                  comments.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-2xl border border-[var(--line)] bg-[var(--canvas)]/35 flex items-start gap-3.5"
                    >
                      {c.avatar ? (
                        <img
                          src={c.avatar}
                          alt={c.name}
                          className="w-9 h-9 rounded-full object-cover border border-[var(--line)] shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-[var(--fg)]/12 text-[var(--fg)] font-bold text-xs grid place-items-center shrink-0">
                          {(c.name || "V").slice(0, 1).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm truncate">
                            {c.name}
                          </span>
                          <span className="text-[11px] font-mono-code text-[var(--fg-muted)] shrink-0">
                            {c.createdAt
                              ? new Date(c.createdAt).toLocaleDateString()
                              : ""}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--fg-muted)] mt-1 leading-relaxed">
                          {c.message}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== EDITORIAL DARK FOOTER CTA ==================== */}
      <footer
        data-band="dark"
        data-chapter=""
        className="border-t border-[var(--line)] pt-24 pb-24"
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-10 lg:px-16 space-y-16">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs text-[var(--fg-muted)]">
              <span className="w-2 h-2 rounded-full bg-[#3ddc84]" />
              <span>Open to projects &amp; collaborations</span>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <img
                src={profile.pfp || "/images/pfp.png"}
                alt={profile.name || "Rommar"}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover object-top border border-[var(--line)]"
              />
              <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.04em] leading-[1.02]">
                Let&apos;s build something solid.
              </h2>
            </div>
          </div>

          {/* 3-Step Horizontal Timeline + Large Circular Indigo CTA */}
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-9 grid sm:grid-cols-3 gap-6 border-t border-[var(--line)] pt-6">
              {[
                {
                  n: "01",
                  title: "Share your idea",
                  sub: "Via the form or direct email",
                },
                {
                  n: "02",
                  title: "Quick reply",
                  sub: "Straight from me, no bots",
                },
                {
                  n: "03",
                  title: "Build together",
                  sub: "Clean code, clear communication",
                },
              ].map((step) => (
                <div key={step.n} className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-mono-code text-[var(--fg-muted)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--fg)]" />
                    <span>{step.n}</span>
                  </div>
                  <div className="font-semibold text-sm">{step.title}</div>
                  <div className="text-xs text-[var(--fg-muted)]">
                    {step.sub}
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-3 flex lg:justify-end">
              <a
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                  profile.email || "rommarsamonte08@gmail.com"
                )}&su=${encodeURIComponent("Portfolio Inquiry")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-[var(--fg)] text-[var(--canvas)] flex flex-col items-center justify-center gap-1.5 text-sm font-semibold shadow-2xl hover:scale-105 transition"
              >
                <span>Email me</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Pill Contact Buttons */}
          <div className="flex flex-wrap gap-3">
            <a
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                profile.email || "rommarsamonte08@gmail.com"
              )}&su=${encodeURIComponent("Portfolio Inquiry")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-editorial text-xs sm:text-sm"
            >
              {profile.email || "rommarsamonte08@gmail.com"}
            </a>
            <a
              href={profile.resume || "/Rommar_Samonte_Resume.pdf"}
              download="Rommar_Samonte_Resume.pdf"
              className="btn-outline-editorial text-xs sm:text-sm"
            >
              Download Resume
            </a>
          </div>

          {/* 5-Column Editorial Metadata Footer Bar */}
          <div className="pt-8 border-t border-[var(--line)] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 text-xs">
            <div>
              <div className="section-label text-[var(--fg-muted)] mb-2">
                Version
              </div>
              <button
                type="button"
                onClick={handleSecretBrandClick}
                className="text-[var(--fg)] font-mono-code cursor-default select-none"
                title={profile.brand || "Rommar.dev"}
              >
                2026 © {profile.brand || "Rommar.dev"}
              </button>
            </div>

            <div>
              <div className="section-label text-[var(--fg-muted)] mb-2">
                Local Time
              </div>
              <div className="font-mono-code">{localTimePHT || "GMT+8"}</div>
            </div>

            <div>
              <div className="section-label text-[var(--fg-muted)] mb-2">
                Location
              </div>
              <div>Daet, Camarines Norte</div>
            </div>

            <div>
              <div className="section-label text-[var(--fg-muted)] mb-2">
                Navigation
              </div>
              <div className="flex flex-wrap gap-3 text-[var(--fg-muted)]">
                <a href="#about" className="hover:text-[var(--fg)]">
                  About
                </a>
                <a href="#portfolio" className="hover:text-[var(--fg)]">
                  Work
                </a>
                <a href="#contact" className="hover:text-[var(--fg)]">
                  Contact
                </a>
              </div>
            </div>

            <div>
              <div className="section-label text-[var(--fg-muted)] mb-2">
                Socials
              </div>
              <div className="flex flex-wrap gap-3 text-[var(--fg-muted)]">
                {socials.map((s) => (
                  <a
                    key={s.id || s.platform}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--fg)]"
                  >
                    {s.platform}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
