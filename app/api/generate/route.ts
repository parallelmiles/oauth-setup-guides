import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { GuideSchema } from "@/lib/schema";

export const maxDuration = 300; // seconds; research takes 1-3 minutes

const client = new Anthropic(); // reads ANTHROPIC_API_KEY
const MODEL = "claude-opus-5-5";
// If the model declines a request, the API retries it on a fallback model it picks.
const FALLBACK = { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const };

const RESEARCH_PROMPT = `You investigate how a developer gets an OAuth app ready so their AI agent's users can connect a given app.
Find out, from the provider's OFFICIAL docs where possible:
- What the developer registers (app type), where (console URL), and the exact steps.
- Whether users outside the developer's own account can connect before any review, and dev/test limits (user caps, token expiry).
- Any review, verification, security assessment or partner program needed for production or for a listing, with stated timelines.
- Scope tiers (sensitive/restricted), rate limits for unreviewed apps, token lifetimes, admin approval needed in customer orgs.
- Whether the provider supports OAuth at all; if not, say so plainly.

Then test what you can: call probe_endpoint on the provider's OIDC discovery document and/or its authorize URL with a fake client_id (e.g. client_id=fake_client_id&redirect_uri=https://example.com/callback&response_type=code). Report what the response showed.

Keep searches focused (about 4-8 searches/fetches). Finish with research notes in plain text:
for each fact give the source URL, and mark facts you TESTED with probe_endpoint as [TESTED], facts from docs as [SOURCED url], and anything inferred or from forums as [UNCERTAIN].
Also list what you initially believed and then corrected, and what you could not verify.`;

const STRUCTURE_PROMPT = `Turn these research notes into a setup guide.
Evidence rules: "tested" only for facts marked [TESTED]; "sourced" only when a source URL from the notes backs it (put the URL in source); otherwise "uncertain" with source "".
Owner: "agent" for work an AI agent can do (research, writing code, manifests, picking scopes, CLI steps); "you" for anything needing a human login, legal/business info, payment, a demo video or a signature; "provider" for waiting on review.
Time estimates should be honest ranges. Put dates as YYYY-MM-DD. Today is ${new Date().toISOString().slice(0, 10)}.`;

const probeTool: Anthropic.Beta.BetaTool = {
  name: "probe_endpoint",
  description:
    "HTTP GET a public https URL without credentials and without following redirects. Returns status, Location header and the start of the body. Use it to test OAuth authorize endpoints with a fake client_id, or to read OIDC discovery documents.",
  input_schema: {
    type: "object",
    properties: { url: { type: "string", description: "Full https URL" } },
    required: ["url"],
  },
};

async function probe(url: string): Promise<string> {
  const u = new URL(url);
  // Only public https hosts by name: no IPs, no localhost, no internal names.
  if (u.protocol !== "https:" || !u.hostname.includes(".") || /^[\d.]+$|^\[/.test(u.hostname) || u.hostname.endsWith(".internal")) {
    return "Refused: only public https URLs by hostname are allowed.";
  }
  const res = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(8000) });
  const body = (await res.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 1500);
  return JSON.stringify({ status: res.status, location: res.headers.get("location"), body });
}

export async function POST(req: Request) {
  const { app } = (await req.json()) as { app?: string };
  const target = (app ?? "").trim().slice(0, 200);
  if (!target) return Response.json({ error: "Enter an app name or website." }, { status: 400 });
  if (!process.env.ANTHROPIC_API_KEY)
    return Response.json({ error: "The server has no ANTHROPIC_API_KEY set." }, { status: 500 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: object) => controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      try {
        // 1) Research: the agent searches, reads docs and probes endpoints.
        const messages: Anthropic.Beta.BetaMessageParam[] = [
          { role: "user", content: `App to investigate: ${target}` },
        ];
        let notes = "";
        for (let turn = 0; turn < 12; turn++) {
          const s = client.beta.messages.stream({
            model: MODEL,
            max_tokens: 32000,
            ...FALLBACK,
            output_config: { effort: "medium" },
            system: RESEARCH_PROMPT,
            tools: [
              { type: "web_search_20260318", name: "web_search", max_uses: 6 },
              { type: "web_fetch_20260318", name: "web_fetch", max_uses: 6 },
              probeTool,
            ],
            messages,
          });
          s.on("contentBlock", (b) => {
            if (b.type === "server_tool_use") {
              const input = b.input as { query?: string; url?: string };
              send({ type: "status", text: input.query ? `Searching: ${input.query}` : `Reading: ${input.url}` });
            }
          });
          const msg = await s.finalMessage();
          messages.push({ role: "assistant", content: msg.content });
          if (msg.stop_reason === "refusal") throw new Error("The model declined this request.");
          if (msg.stop_reason === "pause_turn") continue; // server tools want another turn

          const calls = msg.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use");
          if (calls.length === 0) {
            notes = msg.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n");
            break;
          }
          const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
          for (const c of calls) {
            const url = String((c.input as { url?: unknown }).url ?? "");
            send({ type: "status", text: `Testing endpoint: ${url}` });
            try {
              results.push({ type: "tool_result", tool_use_id: c.id, content: await probe(url) });
            } catch (e) {
              results.push({ type: "tool_result", tool_use_id: c.id, content: `Request failed: ${e}`, is_error: true });
            }
          }
          messages.push({ role: "user", content: results });
        }
        if (!notes) throw new Error("Research did not finish. Try again.");

        // 2) Structure: turn the notes into the guide format with strict JSON output.
        send({ type: "status", text: "Writing the guide" });
        const parsed = await client.beta.messages.parse({
          model: MODEL,
          max_tokens: 16000,
          ...FALLBACK,
          output_config: { effort: "low", format: zodOutputFormat(GuideSchema) },
          system: STRUCTURE_PROMPT,
          messages: [{ role: "user", content: `App: ${target}\n\nResearch notes:\n${notes}` }],
        });
        if (!parsed.parsed_output) throw new Error("Could not build the guide. Try again.");
        send({ type: "guide", guide: parsed.parsed_output });
      } catch (e) {
        send({ type: "error", text: e instanceof Error ? e.message : String(e) });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson" } });
}
