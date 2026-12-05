import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { GuideSchema, type Guide } from "../schema";
import { RESEARCH_PROMPT, structurePrompt } from "./prompts";

// Google retires model names often. Set GEMINI_MODEL in Vercel to change it without editing code.
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
// The guide format as plain JSON Schema (without the "$schema" key, which Gemini doesn't need).
const { $schema, ...jsonSchema } = z.toJSONSchema(GuideSchema);
const ai = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function research(target: string, log: (t: string) => void) {
  const contents = `App to investigate: ${target}`;
  log(`Searching the web with Google Search (${MODEL})…`);
  let res;
  try {
    res = await ai().models.generateContent({
      model: MODEL,
      contents,
      config: { systemInstruction: RESEARCH_PROMPT, tools: [{ googleSearch: {} }] },
    });
  } catch (e) {
    // Some free-tier models don't allow Google Search. Fall back to the model's own knowledge;
    // with no sources, the evidence check marks every claim "uncertain".
    log(`Google Search not available (${e instanceof Error ? e.message.slice(0, 120) : e}). Continuing without it: every claim will be marked uncertain.`);
    res = await ai().models.generateContent({ model: MODEL, contents, config: { systemInstruction: RESEARCH_PROMPT } });
  }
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
