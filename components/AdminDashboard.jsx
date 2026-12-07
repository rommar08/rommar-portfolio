"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Briefcase,
  Check,
  Code2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileUp,
  GraduationCap,
  ImagePlus,
  Layers,
  Lock,
  LogOut,
  MessageSquare,
  Music,
  Plus,
  Save,
  Trash2,
  Trophy,
  User,
} from "lucide-react";
import CosmicBackground from "./CosmicBackground";

const SECTIONS = [
  { id: "profile", label: "Profile & Photos", Icon: User },
  { id: "projects", label: "Projects", Icon: Code2 },
  { id: "certificates", label: "Certificates", Icon: Award },
  { id: "achievements", label: "Achievements", Icon: Trophy },
  { id: "education", label: "Education & Exp", Icon: GraduationCap },
  { id: "tech", label: "Tech & Music", Icon: Layers },
  { id: "comments", label: "Comments", Icon: MessageSquare },
];

function ImageField({ label, value, onChange, category = "media", accept = "image/*" }) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", category);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      onChange(json.url);
    } catch (error) {
      setErr(error.message || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-slate-300 block">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        {value && accept.includes("image") && (
          <img
            src={value}
            alt={label}
            className="w-16 h-16 rounded-xl object-cover border border-slate-700 bg-slate-900 shrink-0"
          />
        )}
        <div className="flex-1 min-w-[200px] space-y-2">
          <input
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or paste URL"
            className="field-input !py-2 text-xs"
          />
          <div className="flex items-center gap-2">
            <label className="btn-secondary !px-3.5 !py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer">
              <ImagePlus className="w-3.5 h-3.5 text-[#eeece8]" />
              <span>{uploading ? "Uploading..." : "Upload File"}</span>
              <input
                type="file"
                accept={accept}
                onChange={handleFile}
                className="hidden"
                disabled={uploading}
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="text-xs text-rose-400 hover:underline"
              >
                Clear
              </button>
            )}
          </div>
          {err && <p className="text-xs text-rose-400">{err}</p>}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard({ initialAuthenticated, initialData }) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState("profile");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    document.documentElement.classList.add("dark");
  }, []);

  const updateData = (updater) => {
    setData((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      return next;
    });
    setDirty(true);
    setStatus("");
  };

  async function handleLogin(e) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Invalid passcode.");
      const dataRes = await fetch("/api/portfolio", { cache: "no-store" });
      const freshData = await dataRes.json();
      setData(freshData);
      setAuthenticated(true);
      setPassword("");
    } catch (err) {
      setLoginError(err.message || "Sign in failed.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setDirty(false);
  }

  async function handleSave() {
    setSaving(true);
    setStatus("");
    try {
      const res = await fetch("/api/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save.");
      setData(json);
      setDirty(false);
      setStatus("Saved! Changes are now live on your portfolio.");
    } catch (err) {
      setStatus(err.message || "Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function deleteComment(id) {
    try {
      const res = await fetch(`/api/comments?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Delete failed");
      setData((prev) => ({ ...prev, comments: json.comments || [] }));
    } catch (err) {
      setStatus(err.message || "Failed to delete comment.");
    }
  }

  if (!authenticated) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] text-slate-100 flex items-center justify-center p-5 relative">
        <CosmicBackground dark />
        <div className="w-full max-w-md glass-card p-7 sm:p-9 space-y-6">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="text-xs text-slate-400 hover:text-[#eeece8] inline-flex items-center gap-1.5 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Portfolio
            </Link>
            <span className="text-[11px] font-mono-code text-[#eeece8]">
              ADMIN PORTAL
            </span>
          </div>

          <div className="text-center space-y-2 pt-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-400/30 text-[#eeece8] grid place-items-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl font-extrabold">
              Admin Sign In
            </h1>
            <p className="text-xs text-slate-400">
              Enter your admin passcode to upload pictures and edit portfolio
              info.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin passcode"
                required
                autoFocus
                className="field-input pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-label="Toggle passcode visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showPw ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            {loginError && (
              <p className="text-xs text-rose-400 text-center">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="btn-primary w-full justify-center"
            >
              {loggingIn ? "Verifying..." : "Unlock Dashboard"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const profile = data?.profile || {};
  const projects = data?.projects || [];
  const certificates = data?.certificates || [];
  const achievements = data?.achievements || [];
  const education = data?.education || [];
  const experience = data?.experience || [];
  const techStack = data?.techStack || [];
  const tracks = data?.tracks || [];
  const comments = data?.comments || [];

  const updateProfile = (key, val) =>
    updateData((d) => ({ ...d, profile: { ...d.profile, [key]: val } }));

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-slate-100 relative pb-20">
      <CosmicBackground dark />

      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#0a0a0a]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-mono-code font-bold text-[#eeece8]">&gt;_</span>
            <h1 className="font-display font-bold text-lg">
              Rommar Portfolio Admin
            </h1>
            {dirty && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px]">
                Unsaved changes
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="btn-secondary !px-3.5 !py-2 text-xs inline-flex items-center gap-1.5"
            >
              <span>View Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleExportJson}
              className="btn-secondary !px-3.5 !py-2 text-xs inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn-primary !px-4 !py-2 text-xs inline-flex items-center gap-1.5"
            >
              {saving ? (
                <span>Saving...</span>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-secondary !px-3.5 !py-2 text-xs text-rose-300 hover:border-rose-400/40"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-5 pt-6 sm:pt-8 grid lg:grid-cols-12 gap-6">
        {/* Sidebar (horizontal scrollable pills on mobile, vertical on desktop) */}
        <aside className="lg:col-span-3 space-y-2 min-w-0">
          <div className="glass-card p-2 flex lg:flex-col gap-1.5 overflow-x-auto">
            {SECTIONS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`lg:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition cursor-pointer shrink-0 ${
                  tab === id
                    ? "bg-[#eeece8] text-[#0a0a0a] shadow-lg"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {status && (
            <div className="glass-card p-3.5 text-xs text-blue-300 flex items-center gap-2 border-blue-500/30">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{status}</span>
            </div>
          )}
        </aside>

        {/* Main Editor Area */}
        <section className="lg:col-span-9 space-y-6">
          {/* PROFILE & PHOTOS */}
          {tab === "profile" && (
            <div className="glass-card p-6 space-y-6">
              <h2 className="font-display text-xl font-bold">
                Profile, Photos & Hero Details
              </h2>

              <div className="grid sm:grid-cols-2 gap-6">
                <ImageField
                  label="Profile Photo (used on Hero Lanyard & About Me)"
                  value={profile.pfp}
                  onChange={(val) => updateProfile("pfp", val)}
                  category="profile"
                />
                <ImageField
                  label="Resume File (PDF)"
                  value={profile.resume}
                  onChange={(val) => updateProfile("resume", val)}
                  category="resume"
                  accept="application/pdf"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">
                    Full Name
                  </label>
                  <input
                    value={profile.name || ""}
                    onChange={(e) => updateProfile("name", e.target.value)}
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">
                    Location
                  </label>
                  <input
                    value={profile.location || ""}
                    onChange={(e) => updateProfile("location", e.target.value)}
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">
                    Hero Greeting (Blue Line)
                  </label>
                  <input
                    value={profile.greeting || ""}
                    onChange={(e) => updateProfile("greeting", e.target.value)}
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">
                    Hero Main Title (White Line)
                  </label>
                  <input
                    value={profile.heroTitle || ""}
                    onChange={(e) => updateProfile("heroTitle", e.target.value)}
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">
                    Contact Email
                  </label>
                  <input
                    value={profile.email || ""}
                    onChange={(e) => updateProfile("email", e.target.value)}
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">
                    Lanyard Badge Tag
                  </label>
                  <input
                    value={profile.lanyardTag || ""}
                    onChange={(e) => updateProfile("lanyardTag", e.target.value)}
                    className="field-input"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">
                  Typewriter Roles (one per line)
                </label>
                <textarea
                  rows={3}
                  value={(profile.typewriterRoles || []).join("\n")}
                  onChange={(e) =>
                    updateProfile(
                      "typewriterRoles",
                      e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean)
                    )
                  }
                  className="field-input"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">
                  Hero Bio
                </label>
                <textarea
                  rows={2}
                  value={profile.heroBio || ""}
                  onChange={(e) => updateProfile("heroBio", e.target.value)}
                  className="field-input"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">
                    About Me — Paragraph 1
                  </label>
                  <textarea
                    rows={3}
                    value={profile.aboutParagraph1 || ""}
                    onChange={(e) =>
                      updateProfile("aboutParagraph1", e.target.value)
                    }
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">
                    About Me — Paragraph 2
                  </label>
                  <textarea
                    rows={3}
                    value={profile.aboutParagraph2 || ""}
                    onChange={(e) =>
                      updateProfile("aboutParagraph2", e.target.value)
                    }
                    className="field-input"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">
                    Lanyard Strap Text
                  </label>
                  <input
                    value={profile.lanyardStrap || ""}
                    onChange={(e) =>
                      updateProfile("lanyardStrap", e.target.value)
                    }
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">
                    Lanyard Card Footer
                  </label>
                  <input
                    value={profile.lanyardFooter || ""}
                    onChange={(e) =>
                      updateProfile("lanyardFooter", e.target.value)
                    }
                    className="field-input"
                  />
                </div>
              </div>

              {/* Social Links Editor */}
              <div className="pt-2 space-y-3 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">
                    Social Links
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateProfile("socials", [
                        ...(profile.socials || []),
                        {
                          id: `soc-${Date.now()}`,
                          platform: "GitHub",
                          handle: "@username",
                          url: "https://github.com/",
                        },
                      ])
                    }
                    className="btn-secondary !px-3 !py-1.5 text-xs"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Social
                  </button>
                </div>
                <div className="space-y-2.5">
                  {(profile.socials || []).map((s) => (
                    <div
                      key={s.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-3 rounded-xl border border-slate-800 bg-slate-900/40"
                    >
                      <input
                        value={s.platform || ""}
                        onChange={(e) =>
                          updateProfile(
                            "socials",
                            (profile.socials || []).map((x) =>
                              x.id === s.id
                                ? { ...x, platform: e.target.value }
                                : x
                            )
                          )
                        }
                        placeholder="Platform"
                        className="field-input sm:col-span-3 !py-1.5 text-xs"
                      />
                      <input
                        value={s.handle || ""}
                        onChange={(e) =>
                          updateProfile(
                            "socials",
                            (profile.socials || []).map((x) =>
                              x.id === s.id
                                ? { ...x, handle: e.target.value }
                                : x
                            )
                          )
                        }
                        placeholder="@handle"
                        className="field-input sm:col-span-3 !py-1.5 text-xs"
                      />
                      <input
                        value={s.url || ""}
                        onChange={(e) =>
                          updateProfile(
                            "socials",
                            (profile.socials || []).map((x) =>
                              x.id === s.id ? { ...x, url: e.target.value } : x
                            )
                          )
                        }
                        placeholder="https://..."
                        className="field-input sm:col-span-5 !py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateProfile(
                            "socials",
                            (profile.socials || []).filter((x) => x.id !== s.id)
                          )
                        }
                        className="sm:col-span-1 text-rose-400 flex justify-end sm:justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PROJECTS */}
          {tab === "projects" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">
                  Projects ({projects.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateData((d) => ({
                      ...d,
                      projects: [
                        {
                          id: `proj-${Date.now()}`,
                          title: "New Project",
                          shortDescription: "Brief summary of your project.",
                          description: "Full project details...",
                          image: "",
                          technologies: ["Java", "Next.js"],
                          liveUrl: "",
                          githubUrl: "",
                        },
                        ...(d.projects || []),
                      ],
                    }))
                  }
                  className="btn-primary !px-4 !py-2 text-xs"
                >
                  <Plus className="w-4 h-4" /> Add Project
                </button>
              </div>

              {projects.map((p, idx) => (
                <div key={p.id} className="glass-card p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono-code text-[#eeece8]">
                      Project #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateData((d) => ({
                          ...d,
                          projects: d.projects.filter((x) => x.id !== p.id),
                        }))
                      }
                      className="text-xs text-rose-400 inline-flex items-center gap-1 hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-300 block mb-1">
                        Title
                      </label>
                      <input
                        value={p.title || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            projects: d.projects.map((x) =>
                              x.id === p.id ? { ...x, title: e.target.value } : x
                            ),
                          }))
                        }
                        className="field-input"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-300 block mb-1">
                        Technologies (comma separated)
                      </label>
                      <input
                        value={(p.technologies || []).join(", ")}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            projects: d.projects.map((x) =>
                              x.id === p.id
                                ? {
                                    ...x,
                                    technologies: e.target.value
                                      .split(",")
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  }
                                : x
                            ),
                          }))
                        }
                        className="field-input"
                      />
                    </div>
                  </div>

                  <ImageField
                    label="Project Screenshot / Cover Image"
                    value={p.image}
                    category="project"
                    onChange={(val) =>
                      updateData((d) => ({
                        ...d,
                        projects: d.projects.map((x) =>
                          x.id === p.id ? { ...x, image: val } : x
                        ),
                      }))
                    }
                  />

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-300 block mb-1">
                        Short Description (Card)
                      </label>
                      <textarea
                        rows={2}
                        value={p.shortDescription || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            projects: d.projects.map((x) =>
                              x.id === p.id
                                ? { ...x, shortDescription: e.target.value }
                                : x
                            ),
                          }))
                        }
                        className="field-input"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-300 block mb-1">
                        Full Description (Detail View)
                      </label>
                      <textarea
                        rows={2}
                        value={p.description || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            projects: d.projects.map((x) =>
                              x.id === p.id
                                ? { ...x, description: e.target.value }
                                : x
                            ),
                          }))
                        }
                        className="field-input"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-300 block mb-1">
                        Live URL (optional)
                      </label>
                      <input
                        value={p.liveUrl || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            projects: d.projects.map((x) =>
                              x.id === p.id
                                ? { ...x, liveUrl: e.target.value }
                                : x
                            ),
                          }))
                        }
                        className="field-input"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-300 block mb-1">
                        GitHub Repo URL (optional)
                      </label>
                      <input
                        value={p.githubUrl || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            projects: d.projects.map((x) =>
                              x.id === p.id
                                ? { ...x, githubUrl: e.target.value }
                                : x
                            ),
                          }))
                        }
                        className="field-input"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* CERTIFICATES */}
          {tab === "certificates" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">
                  Certificates ({certificates.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateData((d) => ({
                      ...d,
                      certificates: [
                        {
                          id: `cert-${Date.now()}`,
                          title: "New Certificate",
                          issuer: "Issuer / Organization",
                          date: "2026",
                          image: "/images/certificate.jpg",
                        },
                        ...(d.certificates || []),
                      ],
                    }))
                  }
                  className="btn-primary !px-4 !py-2 text-xs"
                >
                  <Plus className="w-4 h-4" /> Add Certificate
                </button>
              </div>

              {certificates.map((c) => (
                <div key={c.id} className="glass-card p-5 space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        updateData((d) => ({
                          ...d,
                          certificates: d.certificates.filter(
                            (x) => x.id !== c.id
                          ),
                        }))
                      }
                      className="text-xs text-rose-400 inline-flex items-center gap-1 hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs text-slate-300 block mb-1">
                        Title
                      </label>
                      <input
                        value={c.title || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            certificates: d.certificates.map((x) =>
                              x.id === c.id ? { ...x, title: e.target.value } : x
                            ),
                          }))
                        }
                        className="field-input"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-300 block mb-1">
                        Issuer
                      </label>
                      <input
                        value={c.issuer || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            certificates: d.certificates.map((x) =>
                              x.id === c.id
                                ? { ...x, issuer: e.target.value }
                                : x
                            ),
                          }))
                        }
                        className="field-input"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-300 block mb-1">
                        Date / Year
                      </label>
                      <input
                        value={c.date || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            certificates: d.certificates.map((x) =>
                              x.id === c.id ? { ...x, date: e.target.value } : x
                            ),
                          }))
                        }
                        className="field-input"
                      />
                    </div>
                  </div>
                  <ImageField
                    label="Certificate Picture"
                    value={c.image}
                    category="certificate"
                    onChange={(val) =>
                      updateData((d) => ({
                        ...d,
                        certificates: d.certificates.map((x) =>
                          x.id === c.id ? { ...x, image: val } : x
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {/* ACHIEVEMENTS */}
          {tab === "achievements" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">
                  Achievements & Awards ({achievements.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateData((d) => ({
                      ...d,
                      achievements: [
                        {
                          id: `ach-${Date.now()}`,
                          title: "New Achievement",
                          issuer: "Awarding Body",
                          date: "2026",
                          description: "",
                          image: "",
                        },
                        ...(d.achievements || []),
                      ],
                    }))
                  }
                  className="btn-primary !px-4 !py-2 text-xs"
                >
                  <Plus className="w-4 h-4" /> Add Achievement
                </button>
              </div>

              {achievements.map((a) => (
                <div key={a.id} className="glass-card p-5 space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        updateData((d) => ({
                          ...d,
                          achievements: d.achievements.filter(
                            (x) => x.id !== a.id
                          ),
                        }))
                      }
                      className="text-xs text-rose-400 inline-flex items-center gap-1 hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs text-slate-300 block mb-1">
                        Title
                      </label>
                      <input
                        value={a.title || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            achievements: d.achievements.map((x) =>
                              x.id === a.id ? { ...x, title: e.target.value } : x
                            ),
                          }))
                        }
                        className="field-input"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-300 block mb-1">
                        Issuer
                      </label>
                      <input
                        value={a.issuer || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            achievements: d.achievements.map((x) =>
                              x.id === a.id
                                ? { ...x, issuer: e.target.value }
                                : x
                            ),
                          }))
                        }
                        className="field-input"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-300 block mb-1">
                        Date / Year
                      </label>
                      <input
                        value={a.date || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            achievements: d.achievements.map((x) =>
                              x.id === a.id ? { ...x, date: e.target.value } : x
                            ),
                          }))
                        }
                        className="field-input"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 block mb-1">
                      Description
                    </label>
                    <input
                      value={a.description || ""}
                      onChange={(e) =>
                        updateData((d) => ({
                          ...d,
                          achievements: d.achievements.map((x) =>
                            x.id === a.id
                              ? { ...x, description: e.target.value }
                              : x
                          ),
                        }))
                      }
                      className="field-input"
                    />
                  </div>
                  <ImageField
                    label="Award / Achievement Picture"
                    value={a.image}
                    category="award"
                    onChange={(val) =>
                      updateData((d) => ({
                        ...d,
                        achievements: d.achievements.map((x) =>
                          x.id === a.id ? { ...x, image: val } : x
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {/* EDUCATION & EXPERIENCE */}
          {tab === "education" && (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold">Education</h2>
                  <button
                    type="button"
                    onClick={() =>
                      updateData((d) => ({
                        ...d,
                        education: [
                          ...(d.education || []),
                          {
                            id: `edu-${Date.now()}`,
                            logo: "/images/ucn-logo.jpg",
                            school: "School Name",
                            program: "Program / Strand",
                            period: "2026 - Present",
                          },
                        ],
                      }))
                    }
                    className="btn-primary !px-4 !py-2 text-xs"
                  >
                    <Plus className="w-4 h-4" /> Add School
                  </button>
                </div>

                {education.map((edu) => (
                  <div key={edu.id} className="glass-card p-5 space-y-4">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          updateData((d) => ({
                            ...d,
                            education: d.education.filter(
                              (x) => x.id !== edu.id
                            ),
                          }))
                        }
                        className="text-xs text-rose-400 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                    <div className="grid sm:grid-cols-3 gap-3">
                      <input
                        value={edu.school || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            education: d.education.map((x) =>
                              x.id === edu.id
                                ? { ...x, school: e.target.value }
                                : x
                            ),
                          }))
                        }
                        placeholder="School"
                        className="field-input"
                      />
                      <input
                        value={edu.program || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            education: d.education.map((x) =>
                              x.id === edu.id
                                ? { ...x, program: e.target.value }
                                : x
                            ),
                          }))
                        }
                        placeholder="Program"
                        className="field-input"
                      />
                      <input
                        value={edu.period || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            education: d.education.map((x) =>
                              x.id === edu.id
                                ? { ...x, period: e.target.value }
                                : x
                            ),
                          }))
                        }
                        placeholder="Years"
                        className="field-input"
                      />
                    </div>
                    <ImageField
                      label="School Logo"
                      value={edu.logo}
                      category="school-logo"
                      onChange={(val) =>
                        updateData((d) => ({
                          ...d,
                          education: d.education.map((x) =>
                            x.id === edu.id ? { ...x, logo: val } : x
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-[#eeece8]" /> Experience
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      updateData((d) => ({
                        ...d,
                        experience: [
                          ...(d.experience || []),
                          {
                            id: `exp-${Date.now()}`,
                            logo: "/images/ucn-logo.jpg",
                            organization: "Organization",
                            role: "Role",
                            period: "2026",
                          },
                        ],
                      }))
                    }
                    className="btn-primary !px-4 !py-2 text-xs"
                  >
                    <Plus className="w-4 h-4" /> Add Experience
                  </button>
                </div>

                {experience.map((exp) => (
                  <div key={exp.id} className="glass-card p-5 space-y-4">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          updateData((d) => ({
                            ...d,
                            experience: d.experience.filter(
                              (x) => x.id !== exp.id
                            ),
                          }))
                        }
                        className="text-xs text-rose-400 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                    <div className="grid sm:grid-cols-3 gap-3">
                      <input
                        value={exp.organization || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            experience: d.experience.map((x) =>
                              x.id === exp.id
                                ? { ...x, organization: e.target.value }
                                : x
                            ),
                          }))
                        }
                        placeholder="Organization"
                        className="field-input"
                      />
                      <input
                        value={exp.role || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            experience: d.experience.map((x) =>
                              x.id === exp.id
                                ? { ...x, role: e.target.value }
                                : x
                            ),
                          }))
                        }
                        placeholder="Role"
                        className="field-input"
                      />
                      <input
                        value={exp.period || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            experience: d.experience.map((x) =>
                              x.id === exp.id
                                ? { ...x, period: e.target.value }
                                : x
                            ),
                          }))
                        }
                        placeholder="Period"
                        className="field-input"
                      />
                    </div>
                    <ImageField
                      label="Organization Logo"
                      value={exp.logo}
                      category="exp-logo"
                      onChange={(val) =>
                        updateData((d) => ({
                          ...d,
                          experience: d.experience.map((x) =>
                            x.id === exp.id ? { ...x, logo: val } : x
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TECH STACK & MUSIC */}
          {tab === "tech" && (
            <div className="space-y-6">
              <div className="glass-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold">Tech Stack</h2>
                  <button
                    type="button"
                    onClick={() =>
                      updateData((d) => ({
                        ...d,
                        techStack: [
                          ...(d.techStack || []),
                          {
                            id: `tech-${Date.now()}`,
                            name: "Python",
                            color: "#3776AB",
                            iconKey: "python",
                          },
                        ],
                      }))
                    }
                    className="btn-primary !px-4 !py-2 text-xs"
                  >
                    <Plus className="w-4 h-4" /> Add Tech
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {techStack.map((t) => (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 flex flex-wrap sm:flex-nowrap items-center gap-2"
                    >
                      <input
                        value={t.name}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            techStack: d.techStack.map((x) =>
                              x.id === t.id ? { ...x, name: e.target.value } : x
                            ),
                          }))
                        }
                        className="field-input !py-1.5 text-xs min-w-[100px] flex-1"
                        placeholder="Name"
                      />
                      <input
                        value={t.iconKey || ""}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            techStack: d.techStack.map((x) =>
                              x.id === t.id
                                ? { ...x, iconKey: e.target.value }
                                : x
                            ),
                          }))
                        }
                        className="field-input !py-1.5 text-xs w-24"
                        placeholder="iconKey"
                      />
                      <input
                        type="color"
                        value={t.color || "#3b82f6"}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            techStack: d.techStack.map((x) =>
                              x.id === t.id
                                ? { ...x, color: e.target.value }
                                : x
                            ),
                          }))
                        }
                        className="w-9 h-9 rounded-lg bg-transparent border border-slate-700 cursor-pointer shrink-0"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateData((d) => ({
                            ...d,
                            techStack: d.techStack.filter((x) => x.id !== t.id),
                          }))
                        }
                        className="text-rose-400 p-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold flex items-center gap-2">
                    <Music className="w-5 h-5 text-[#1DB954]" /> Spotify Playlist
                    & Tracks
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      updateData((d) => ({
                        ...d,
                        tracks: [
                          ...(d.tracks || []),
                          {
                            id: `trk-${Date.now()}`,
                            title: "New Song",
                            artist: "Artist",
                            duration: "03:00",
                          },
                        ],
                      }))
                    }
                    className="btn-primary !px-4 !py-2 text-xs"
                  >
                    <Plus className="w-4 h-4" /> Add Track
                  </button>
                </div>

                <div>
                  <label className="text-xs text-slate-300 block mb-1">
                    Spotify Playlist URL
                  </label>
                  <input
                    value={profile.spotifyUrl || ""}
                    onChange={(e) =>
                      updateProfile("spotifyUrl", e.target.value)
                    }
                    className="field-input"
                  />
                </div>

                <div className="space-y-2">
                  {tracks.map((trk) => (
                    <div
                      key={trk.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 sm:p-0 rounded-xl border border-slate-800 sm:border-0"
                    >
                      <input
                        value={trk.title}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            tracks: d.tracks.map((x) =>
                              x.id === trk.id
                                ? { ...x, title: e.target.value }
                                : x
                            ),
                          }))
                        }
                        placeholder="Song title"
                        className="field-input sm:col-span-5 !py-1.5 text-xs"
                      />
                      <input
                        value={trk.artist}
                        onChange={(e) =>
                          updateData((d) => ({
                            ...d,
                            tracks: d.tracks.map((x) =>
                              x.id === trk.id
                                ? { ...x, artist: e.target.value }
                                : x
                            ),
                          }))
                        }
                        placeholder="Artist"
                        className="field-input sm:col-span-4 !py-1.5 text-xs"
                      />
                      <div className="sm:col-span-3 flex items-center gap-2">
                        <input
                          value={trk.duration || ""}
                          onChange={(e) =>
                            updateData((d) => ({
                              ...d,
                              tracks: d.tracks.map((x) =>
                                x.id === trk.id
                                  ? { ...x, duration: e.target.value }
                                  : x
                              ),
                            }))
                          }
                          placeholder="03:00"
                          className="field-input !py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateData((d) => ({
                              ...d,
                              tracks: d.tracks.filter((x) => x.id !== trk.id),
                            }))
                          }
                          className="text-rose-400 p-1.5 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* COMMENTS MODERATION */}
          {tab === "comments" && (
            <div className="glass-card p-6 space-y-4">
              <h2 className="font-display text-xl font-bold">
                Visitor Comments ({comments.length})
              </h2>
              {comments.length === 0 ? (
                <p className="text-sm text-slate-400">No comments yet.</p>
              ) : (
                <div className="space-y-3">
                  {comments.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 flex items-start justify-between gap-4"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        {c.avatar ? (
                          <img
                            src={c.avatar}
                            alt={c.name}
                            className="w-10 h-10 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-blue-600/20 text-blue-300 grid place-items-center font-bold shrink-0">
                            {(c.name || "V").slice(0, 1).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-sm">{c.name}</div>
                          <p className="text-xs text-slate-300 mt-1">
                            {c.message}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteComment(c.id)}
                        className="text-xs text-rose-400 hover:underline inline-flex items-center gap-1 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
