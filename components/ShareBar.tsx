"use client";
import { useState } from "react";
import type { Guide } from "@/lib/schema";
import { toMarkdown } from "@/lib/markdown";

export default function ShareBar({ guide }: { guide: Guide }) {
  const [msg, setMsg] = useState("");
  const copy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setMsg(`${label} copied`);
    setTimeout(() => setMsg(""), 2000);
  };
  return (
    <div className="share">
      <button onClick={() => copy(window.location.href, "Link")}>Copy share link</button>
      <button onClick={() => copy(toMarkdown(guide), "Markdown")}>Copy as Markdown</button>
      <span className="muted">{msg}</span>
    </div>
  );
}
