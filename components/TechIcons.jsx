"use client";

const ICONS = {
  java: (
    <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none" stroke="#F89820" strokeWidth="2.8" strokeLinecap="round">
      <path d="M10 24h22v8a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8z" />
      <path d="M32 26h3a4 4 0 0 1 0 8h-3" />
      <path d="M18 8c4 3-4 5 0 9M25 8c4 3-4 5 0 9" />
    </svg>
  ),
  javascript: (
    <svg viewBox="0 0 48 48" className="w-11 h-11">
      <rect width="48" height="48" rx="8" fill="#F7DF1E" />
      <text x="42" y="42" fontSize="22" fontWeight="800" fontFamily="Arial, sans-serif" textAnchor="end" fill="#000">
        JS
      </text>
    </svg>
  ),
  css: (
    <svg viewBox="0 0 48 48" className="w-11 h-11">
      <path d="M7 4h34l-3 34-14 6-14-6z" fill="#2965F1" />
      <text x="24" y="30" fontSize="13" fontWeight="700" fontFamily="Arial, sans-serif" textAnchor="middle" fill="#fff">
        CSS
      </text>
    </svg>
  ),
  html: (
    <svg viewBox="0 0 48 48" className="w-11 h-11">
      <path d="M7 4h34l-3 34-14 6-14-6z" fill="#E34F26" />
      <text x="24" y="30" fontSize="12" fontWeight="700" fontFamily="Arial, sans-serif" textAnchor="middle" fill="#fff">
        HTML
      </text>
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" className="w-11 h-11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  ),
  vercel: (
    <svg viewBox="0 0 48 48" className="w-11 h-11">
      <path d="M24 8 42 40H6z" fill="currentColor" />
    </svg>
  ),
  gemini: (
    <svg viewBox="0 0 48 48" className="w-11 h-11">
      <defs>
        <linearGradient id="gemGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4285F4" />
          <stop offset="1" stopColor="#C084FC" />
        </linearGradient>
      </defs>
      <path d="M24 2C25 14 34 23 46 24 34 25 25 34 24 46 23 34 14 25 2 24 14 23 23 14 24 2Z" fill="url(#gemGrad)" />
    </svg>
  ),
  claude: (
    <svg viewBox="0 0 48 48" className="w-11 h-11" stroke="#D97757" strokeWidth="4.6" strokeLinecap="round">
      <path d="M24 5v38M5 24h38M10.5 10.5l27 27M37.5 10.5l-27 27M15 6.5l18 35M33 6.5l-18 35M6.5 15l35 18M6.5 33l35-18" />
    </svg>
  ),
  react: (
    <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none" stroke="#38BDF8" strokeWidth="2.2">
      <circle cx="24" cy="24" r="3.5" fill="#38BDF8" />
      <ellipse cx="24" cy="24" rx="19" ry="7.5" />
      <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(60 24 24)" />
      <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(120 24 24)" />
    </svg>
  ),
  python: (
    <svg viewBox="0 0 48 48" className="w-11 h-11">
      <path d="M24 6c-8 0-8 4-8 7v4h9v2H13c-4 0-7 3-7 8s3 8 7 8h3v-5c0-4 3-7 7-7h10c3 0 6-2 6-6V13c0-4-4-7-15-7Z" fill="#3776AB" />
      <path d="M24 42c8 0 8-4 8-7v-4h-9v-2h12c4 0 7-3 7-8s-3-8-7-8h-3v5c0 4-3 7-7 7H15c-3 0-6 2-6 6v4c0 4 4 7 15 7Z" fill="#FFD43B" />
    </svg>
  ),
  nodejs: (
    <svg viewBox="0 0 48 48" className="w-11 h-11">
      <path d="M24 4 41 14v20L24 44 7 34V14z" fill="#3C873A" />
      <text x="24" y="28" fontSize="11" fontWeight="700" fontFamily="Arial" textAnchor="middle" fill="#fff">
        Node
      </text>
    </svg>
  ),
  mysql: (
    <svg viewBox="0 0 48 48" className="w-11 h-11">
      <rect width="48" height="48" rx="10" fill="#00758F" />
      <text x="24" y="29" fontSize="12" fontWeight="700" fontFamily="Arial" textAnchor="middle" fill="#fff">
        SQL
      </text>
    </svg>
  ),
  git: (
    <svg viewBox="0 0 48 48" className="w-11 h-11">
      <rect x="10" y="10" width="28" height="28" rx="5" transform="rotate(45 24 24)" fill="#F05032" />
      <circle cx="24" cy="18" r="2.6" fill="#fff" />
      <circle cx="24" cy="30" r="2.6" fill="#fff" />
      <circle cx="30" cy="24" r="2.6" fill="#fff" />
      <path d="M24 18v12M24 20l6 4" stroke="#fff" strokeWidth="2.4" />
    </svg>
  ),
};

export default function TechIcon({ iconKey = "", name = "", color = "#3b82f6" }) {
  const key = (iconKey || name || "").toLowerCase().trim();
  if (ICONS[key]) {
    return <span style={{ color }}>{ICONS[key]}</span>;
  }
  const abbr = (name || "T").slice(0, 3).toUpperCase();
  return (
    <div
      className="w-11 h-11 rounded-xl flex items-center justify-center font-mono-code font-bold text-sm border"
      style={{
        color,
        borderColor: `${color}66`,
        background: `${color}1f`,
      }}
    >
      {abbr}
    </div>
  );
}
