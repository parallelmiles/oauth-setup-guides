import * as gemini from "@/lib/agent/gemini";
import * as claude from "@/lib/agent/claude";
import { testEndpoints } from "@/lib/agent/probe";
import type { Guide } from "@/lib/schema";

export const maxDuration = 300; // seconds; research takes 1-3 minutes

// Gemini (free tier) by default; Claude if only an Anthropic key is set.
const agent = process.env.GEMINI_API_KEY ? gemini : process.env.ANTHROPIC_API_KEY ? claude : null;

// Code-level check on the model's labels: a "sourced" link must be a page the agent actually read,
// and "tested" needs a real endpoint test. Anything else becomes "uncertain".
function enforceEvidence(guide: Guide, sources: string[], tested: boolean): Guide {
  const fix = <T extends { evidence: string; source: string }>(c: T): T =>
    c.evidence === "tested" && !tested
      ? { ...c, evidence: "uncertain" }
      : c.evidence === "sourced" && !sources.includes(c.source)
        ? { ...c, evidence: "uncertain", source: "" }
        : c;
  return {
    ...guide,
    steps: guide.steps.map(fix),
    requirements: guide.requirements.map(fix),
    nuances: guide.nuances.map(fix),
    blockers: guide.blockers.map(fix),
    // With no pages read and no endpoint test, nothing could be confirmed.
    verification:
      sources.length || tested
        ? guide.verification
        : guide.verification.map((v) => ({ ...v, result: "unverified" as const })),
  };
}

export async function POST(req: Request) {
  const { app } = (await req.json()) as { app?: string };
  const target = (app ?? "").trim().slice(0, 200);
  if (!target) return Response.json({ error: "Enter an app name or website." }, { status: 400 });
  if (!agent) return Response.json({ error: "The server has no GEMINI_API_KEY set." }, { status: 500 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: object) => controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      const log = (text: string) => send({ type: "status", text });
      try {
        // 1) Research: search and read the provider's docs.
        const { notes, sources } = await agent.research(target, log);
        if (!notes) throw new Error("Research returned nothing. Try again.");

        // 2) Try it: call the provider's OAuth endpoints with a fake client ID.
        const { report, tested } = await testEndpoints(notes, log);

        // 3) Write: turn notes + test results into the guide format.
        log("Writing the guide…");
        const guide = await agent.structure(target, `${notes}\n\nENDPOINT TESTS (run by our server):\n${report}`, sources);
        send({ type: "guide", guide: enforceEvidence(guide, sources, tested) });
      } catch (e) {
        send({ type: "error", text: e instanceof Error ? e.message : String(e) });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson" } });
}
