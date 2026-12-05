"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SearchForm() {
  const router = useRouter();
  const [app, setApp] = useState("");
  return (
    <form
      className="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (app.trim()) router.push(`/generate?app=${encodeURIComponent(app.trim())}`);
      }}
    >
      <input
        value={app}
        onChange={(e) => setApp(e.target.value)}
        placeholder="Any app name or website, e.g. Zoom or linear.app"
        aria-label="App name or website"
      />
      <button type="submit">Research it live</button>
    </form>
  );
}
