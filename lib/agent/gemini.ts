import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { GuideSchema, type Guide } from "../schema";
import { RESEARCH_PROMPT, structurePrompt } from "./prompts";

// Google retires model names often. Set GEMINI_MODEL in Vercel to change it without editing code.
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
// The guide format as plain JSON Schema (without the "$schema" key, which Gemini doesn't need).
const { $schema, ...jsonSchema } = z.toJSONSchema(GuideSchema);
const ai = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Fetch a page and return its readable text, or null if it doesn't load.
async function readPage(url: string): Promise<string | null> {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const html = await r.text();
    return html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 12000);
  } catch {
    return null;
  }
}

export async function research(target: string, log: (t: string) => void) {
  const contents = `App to investigate: ${target}`;
  log(`Searching the web with Google Search (${MODEL})…`);
  try {
    const res = await ai().models.generateContent({
      model: MODEL,
      contents,
      config: { systemInstruction: RESEARCH_PROMPT, tools: [{ googleSearch: {} }] },
    });
    const meta = res.candidates?.[0]?.groundingMetadata;
    for (const q of meta?.webSearchQueries ?? []) log(`Searched: ${q}`);
    // Grounding links are Google redirect URLs; follow each once to get the real page address.
    const sources = await Promise.all(
      (meta?.groundingChunks ?? []).flatMap((c) => (c.web?.uri ? [c.web.uri] : [])).map(async (uri) => {
        try {
          const r = await fetch(uri, { redirect: "manual", signal: AbortSignal.timeout(5000) });
          return r.headers.get("location") ?? uri;
        } catch {
          return uri;
        }
      })
    );
    for (const s of sources) log(`Read: ${s}`);
    return { notes: res.text ?? "", sources: [...new Set(sources)] };
  } catch {
    // Free-tier keys often have no Google Search quota. Instead: the model suggests official doc
    // pages, our server fetches them, and the model reads only pages that really loaded.
    log("Google Search isn't available on this key, so the agent will open the official docs directly.");
  }

  const pick = await ai().models.generateContent({
    model: MODEL,
    contents: `List up to 6 official developer documentation URLs about creating an OAuth app for ${target}, its app review / verification / marketplace listing process, and its OAuth scopes. Only URLs on the provider's own domains. One URL per line, nothing else.`,
  });
  const urls = [...new Set((pick.text ?? "").match(/https:\/\/[^\s)>\]"']+/g) ?? [])].slice(0, 6);
  const pages: { url: string; text: string }[] = [];
  for (const url of urls) {
    log(`Reading: ${url}`);
    const text = await readPage(url);
    if (text) pages.push({ url, text });
    else log(`  not reachable, skipped`);
  }

  const res = await ai().models.generateContent({
    model: MODEL,
    contents: `${contents}\n\nPages fetched by our server (cite these URLs):\n\n${pages.map((p) => `URL: ${p.url}\n${p.text}`).join("\n\n---\n\n") || "(no pages could be loaded)"}`,
    config: { systemInstruction: RESEARCH_PROMPT },
  });
  return { notes: res.text ?? "", sources: pages.map((p) => p.url) };
}

export async function structure(target: string, notes: string, sources: string[]): Promise<Guide> {
  const res = await ai().models.generateContent({
    model: MODEL,
    contents: `App: ${target}\n\nResearch notes:\n${notes}`,
    config: {
      systemInstruction: structurePrompt(sources),
      responseMimeType: "application/json",
      responseJsonSchema: jsonSchema,
    },
  });
  return GuideSchema.parse(JSON.parse(res.text ?? ""));
}
