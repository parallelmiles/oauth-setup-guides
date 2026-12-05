"use client";
import { useEffect, useRef, useState } from "react";
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import type { Guide } from "@/lib/schema";
import GuideView from "@/components/GuideView";
import ShareBar from "@/components/ShareBar";
import SearchForm from "@/components/SearchForm";

// A generated guide is stored in the URL itself (#g=...), so the link is the share. No database needed.
export default function GeneratePage() {
  const [guide, setGuide] = useState<Guide | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [app, setApp] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const shared = new URLSearchParams(window.location.hash.slice(1)).get("g");
    if (shared) {
      const json = decompressFromEncodedURIComponent(shared);
      if (json) return setGuide(JSON.parse(json));
    }
    const target = new URLSearchParams(window.location.search).get("app") ?? "";
    setApp(target);
    if (target) run(target);
  }, []);

  async function run(target: string) {
    const started = Date.now();
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ app: target }),
      });
      if (!res.ok || !res.body) throw new Error((await res.json()).error ?? `HTTP ${res.status}`);
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines.filter(Boolean)) {
          const ev = JSON.parse(line);
          const secs = Math.round((Date.now() - started) / 1000);
          if (ev.type === "status") setLog((l) => [...l, `${secs}s  ${ev.text}`]);
          if (ev.type === "error") setError(ev.text);
          if (ev.type === "guide") {
            setGuide(ev.guide);
            history.replaceState(null, "", `/generate#g=${compressToEncodedURIComponent(JSON.stringify(ev.guide))}`);
          }
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  if (guide)
    return (
      <>
        <p className="muted">
          Generated live by an AI agent from web research and endpoint tests. Treat <b>uncertain</b> items as leads, not facts.
        </p>
        <ShareBar guide={guide} />
        <GuideView guide={guide} />
      </>
    );

  return (
    <>
      <SearchForm />
      {app && <h1>Researching {app}…</h1>}
      {app && !error && <p className="muted">The agent searches official docs, reads them, and tests the provider's OAuth endpoints. This takes 1-3 minutes.</p>}
      {error && <p className="error">Error: {error}</p>}
      <pre className="log">{log.join("\n") || (app ? "Starting…" : "Enter an app above.")}</pre>
    </>
  );
}
