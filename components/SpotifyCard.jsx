"use client";
import { useState } from "react";
import {
  ArrowUpRight,
  Disc3,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "lucide-react";

export default function SpotifyCard({ profile, tracks = [] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const list = tracks.length
    ? tracks
    : [{ id: "1", title: "It’s Me", artist: "ILLIT", duration: "02:58" }];
  const current = list[activeIdx % list.length];
  const spotifyUrl =
    profile?.spotifyUrl ||
    "https://open.spotify.com/playlist/6HrWwuC0oni3Nfs6o9Nj8s";

  const stepTrack = (delta) => {
    setActiveIdx((idx) => (idx + delta + list.length) % list.length);
  };

  return (
    <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
      {/* Left Editorial Copy */}
      <div className="lg:col-span-5 space-y-5">
        <p className="section-label text-[var(--fg-muted)]">On Repeat</p>
        <h3 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06]">
          A little music.{" "}
          <span className="text-[var(--fg-muted)] font-light">A lot of ideas.</span>
        </h3>
        <p className="text-sm sm:text-base text-[var(--fg-muted)] leading-relaxed max-w-md">
          Music keeps my focus sharp while debugging code and designing
          back-end logic. Spin the playlist I listen to during coding sessions.
        </p>
        <div className="pt-2">
          <a
            href={spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="t-link font-medium"
          >
            <Disc3 className="w-4 h-4 text-[#1DB954]" />
            <span>Open on Spotify</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Right Embedded Spotify Player */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl border border-[var(--line)] bg-[#0f1014] text-[#eeece8] p-5 sm:p-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-white/10">
            {/* 2x2 Cover Tile */}
            <div className="w-20 h-20 rounded-xl overflow-hidden grid grid-cols-2 grid-rows-2 shrink-0 border border-white/10">
              <div className="bg-neutral-800 flex items-center justify-center text-[10px] font-bold">
                ILLIT
              </div>
              <div className="bg-neutral-900 flex items-center justify-center text-[10px] font-bold">
                BM
              </div>
              <div className="bg-neutral-900 flex items-center justify-center text-[10px] font-bold">
                SB19
              </div>
              <div className="bg-neutral-800 flex items-center justify-center text-[10px] font-bold">
                COR
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display font-bold text-lg truncate">
                    {profile?.playlistName || "My Daily Rotation"}
                  </div>
                  <div className="text-xs text-white/55">
                    {profile?.playlistCreator || "Rommar"} · {list.length} tracks
                  </div>
                </div>
                <a
                  href={spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open playlist in Spotify"
                  className="w-8 h-8 rounded-full bg-[#1DB954]/15 text-[#1DB954] grid place-items-center hover:bg-[#1DB954]/25 transition shrink-0"
                >
                  <Disc3 className="w-4 h-4" />
                </a>
              </div>

              <div className="mt-3.5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => stepTrack(-1)}
                  aria-label="Previous track"
                  className="text-white/50 hover:text-white transition cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <div className="flex-1 h-1 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-[#eeece8] transition-all duration-500 ${
                      playing ? "w-2/3" : "w-1/4"
                    }`}
                  />
                </div>
                <span className="text-[11px] font-mono-code text-white/50 tabular-nums">
                  {current.duration || "03:00"}
                </span>
                <button
                  type="button"
                  onClick={() => stepTrack(1)}
                  aria-label="Next track"
                  className="text-white/50 hover:text-white transition cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? "Pause preview" : "Play preview"}
                  className="w-9 h-9 rounded-full bg-[#eeece8] text-[#0a0a0a] grid place-items-center hover:scale-105 transition shrink-0 cursor-pointer"
                >
                  {playing ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <ul className="mt-3 max-h-60 overflow-y-auto space-y-1 pr-1">
            {list.map((t, i) => {
              const isSelected = i === activeIdx % list.length;
              return (
                <li key={t.id || t.title + i}>
                  <div
                    onClick={() => {
                      setActiveIdx(i);
                      setPlaying(true);
                    }}
                    className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl transition cursor-pointer ${
                      isSelected
                        ? "bg-white/12 border border-white/25"
                        : "hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-5 text-xs font-mono-code text-right ${
                          isSelected ? "text-white font-semibold" : "text-white/40"
                        }`}
                      >
                        {isSelected && playing ? "▶" : String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-white truncate">
                          {t.title}
                        </div>
                        <div className="text-xs text-white/50 truncate">
                          {t.artist}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-mono-code text-white/40">
                        {t.duration || "03:00"}
                      </span>
                      <a
                        href={spotifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-white/40 hover:text-[#1DB954] transition"
                        title="Open in Spotify"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
