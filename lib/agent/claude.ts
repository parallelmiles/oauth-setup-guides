import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { GuideSchema, type Guide } from "../schema";
import { RESEARCH_PROMPT, structurePrompt } from "./prompts";

// Optional: used only when ANTHROPIC_API_KEY is set and GEMINI_API_KEY is not.
const MODEL = "claude-opus-5-5";
// If the model declines a request, the API retries it on a fallback model.
const FALLBACK = { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const };

export async function research(target: string, log: (t: string) => void) {
  const client = new Anthropic();
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: `App to investigate: ${target}` }];
  const sources = new Set<string>();
  for (let turn = 0; turn < 6; turn++) {
    const s = client.beta.messages.stream({
      model: MODEL,
      max_tokens: 32000,
      ...FALLBACK,
      output_config: { effort: "medium" },
      system: RESEARCH_PROMPT,
      tools: [
        { type: "web_search_20260318", name: "web_search", max_uses: 6 },
        { type: "web_fetch_20260318", name: "web_fetch", max_uses: 6 },
      ],
      messages,
    });
    s.on("contentBlock", (b) => {
      if (b.type === "server_tool_use") {
        const input = b.input as { query?: string; url?: string };
        log(input.query ? `Searching: ${input.query}` : `Reading: ${input.url}`);
      }
      if (b.type === "web_search_tool_result" && Array.isArray(b.content)) b.content.forEach((r) => sources.add(r.url));
      if (b.type === "web_fetch_tool_result" && "url" in b.content) sources.add(b.content.url);
    });
    const msg = await s.finalMessage();
    if (msg.stop_reason === "refusal") throw new Error("The model declined this request.");
    messages.push({ role: "assistant", content: msg.content });
    if (msg.stop_reason === "pause_turn") continue; // server tools want another turn
    const notes = msg.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n");
    return { notes, sources: [...sources] };
  }
  throw new Error("Research did not finish. Try again.");
}

export async function structure(target: string, notes: string, sources: string[]): Promise<Guide> {
  const res = await new Anthropic().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    ...FALLBACK,
    output_config: { effort: "low", format: zodOutputFormat(GuideSchema) },
    system: structurePrompt(sources),
    messages: [{ role: "user", content: `App: ${target}\n\nResearch notes:\n${notes}` }],
  });
  if (!res.parsed_output) throw new Error("Could not build the guide. Try again.");
  return res.parsed_output;
}
