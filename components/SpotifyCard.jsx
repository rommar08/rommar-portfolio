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
    <div className="glass-card p-6 sm:p-10">
      <div className="grid lg:grid-cols-12 gap-8 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-5 space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.08] tracking-tight">
            <span className="text-[var(--fg)]">A little music.</span>
            <br />
            <span className="hero-gradient">A lot of ideas.</span>
          </h2>
          <p className="text-sm sm:text-base text-[var(--mut)] leading-relaxed max-w-md">
            Music keeps my focus sharp while debugging code and designing
            systems. Check out the playlist I spin during coding sessions.
          </p>
          <a
            href={spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary !px-5 !py-2.5 text-xs sm:text-sm inline-flex items-center gap-2"
          >
            <Disc3 className="w-4 h-4 text-[#1DB954]" />
            <span>Daily Rotation on Spotify</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Right Embedded Player Card */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-700/60 bg-[#080d1d]/90 text-white p-4 sm:p-5 shadow-2xl">
            {/* Player Top */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-slate-800">
              {/* 2x2 Album Art Collage */}
              <div className="w-20 h-20 rounded-xl overflow-hidden grid grid-cols-2 grid-rows-2 shrink-0 border border-white/10 shadow-lg">
                <div className="bg-gradient-to-br from-blue-600 to-indigo-900 flex items-center justify-center text-[10px] font-bold">
                  ILLIT
                </div>
                <div className="bg-gradient-to-br from-rose-500 to-slate-900 flex items-center justify-center text-[10px] font-bold">
                  BM
                </div>
                <div className="bg-gradient-to-br from-cyan-500 to-blue-950 flex items-center justify-center text-[10px] font-bold">
                  SB19
                </div>
                <div className="bg-gradient-to-br from-violet-500 to-slate-900 flex items-center justify-center text-[10px] font-bold">
                  COR
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-lg truncate">
                      {profile?.playlistName || "My Daily Rotation"}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {profile?.playlistCreator || "Rommar"} · {list.length}{" "}
                      tracks
                    </p>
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

                {/* Scrubber & Controls */}
                <div className="mt-3 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => stepTrack(-1)}
                    aria-label="Previous track"
                    className="text-slate-400 hover:text-white transition"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r from-[#1DB954] to-blue-400 transition-all duration-500 ${
                        playing ? "w-2/3" : "w-1/4"
                      }`}
                    />
                  </div>
                  <span className="text-[11px] font-mono-code text-slate-400 tabular-nums">
                    {current.duration || "03:00"}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepTrack(1)}
                    aria-label="Next track"
                    className="text-slate-400 hover:text-white transition"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? "Pause preview" : "Play preview"}
                    className="w-9 h-9 rounded-full bg-white text-slate-950 grid place-items-center hover:scale-105 transition shrink-0"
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

            {/* Tracklist */}
            <ul className="mt-3 max-h-56 overflow-y-auto space-y-1 pr-1">
              {list.map((t, i) => {
                const isSelected = i === activeIdx % list.length;
                return (
                  <li key={t.id || t.title + i}>
                    <div
                      className={`group flex items-center justify-between gap-3 px-3 py-2 rounded-xl transition cursor-pointer ${
                        isSelected
                          ? "bg-blue-500/15 border border-blue-400/30"
                          : "hover:bg-white/5 border border-transparent"
                      }`}
                      onClick={() => {
                        setActiveIdx(i);
                        setPlaying(true);
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-5 text-xs font-mono-code text-right ${
                            isSelected
                              ? "text-[#1DB954] font-semibold"
                              : "text-slate-500"
                          }`}
                        >
                          {isSelected && playing ? "▶" : i + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-white truncate">
                            {t.title}
                          </div>
                          <div className="text-xs text-slate-400 truncate">
                            {t.artist}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-mono-code text-slate-500">
                          {t.duration || "03:00"}
                        </span>
                        <a
                          href={spotifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-slate-500 hover:text-[#1DB954] transition"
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
    </div>
  );
}
