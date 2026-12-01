"use client";
import { useEffect, useState } from "react";

export default function Typewriter({ phrases = [] }) {
  const list = phrases.length ? phrases : ["Aspiring Back End Developer"];
  const [index, setIndex] = useState(0);
  const [sub, setSub] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = list[index % list.length];
    let timeout;

    if (!deleting && sub < current.length) {
      timeout = setTimeout(() => setSub((s) => s + 1), 65);
    } else if (!deleting && sub === current.length) {
      timeout = setTimeout(() => setDeleting(true), 1700);
    } else if (deleting && sub > 0) {
      timeout = setTimeout(() => setSub((s) => s - 1), 35);
    } else if (deleting && sub === 0) {
      setDeleting(false);
      setIndex((i) => (i + 1) % list.length);
    }

    return () => clearTimeout(timeout);
  }, [sub, deleting, index, list]);

  const text = list[index % list.length].slice(0, sub);

  return (
    <div className="font-mono-code text-base sm:text-lg text-slate-300 dark:text-slate-200 flex items-center gap-1 min-h-[1.75rem]">
      <span>{text}</span>
      <span className="inline-block w-[2px] h-5 bg-blue-400 animate-pulse" />
    </div>
  );
}
