import { z } from "zod";

// Every claim carries an evidence label so readers know how much to trust it.
//  tested    = we ran something (e.g. hit the real endpoint) and saw the result
//  sourced   = an official doc says so (link in `source`)
//  uncertain = inferred, second-hand, or could not be confirmed
export const Evidence = z.enum(["tested", "sourced", "uncertain"]);

export const Claim = z.object({
  text: z.string(),
  evidence: Evidence,
  source: z.string().describe("URL backing the claim, or empty string"),
});

export const Step = z.object({
  title: z.string(),
  detail: z.string(),
  owner: z
    .enum(["agent", "you", "provider"])
    .describe("agent = an AI agent can do it; you = a human must; provider = waiting on the provider"),
  evidence: Evidence,
  source: z.string(),
});

export const GuideSchema = z.object({
  name: z.string(),
  website: z.string(),
  category: z.string(),
  summary: z.string().describe("2-3 sentences: what you register and the main hurdle"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  difficultyReason: z.string(),
  appType: z.string().describe("What you register, e.g. 'GitHub App' or 'Google Cloud OAuth client'"),
  consoleUrl: z.string().describe("Where developers create the app"),
  time: z.object({
    handsOn: z.string().describe("Active work, e.g. '20-40 min'"),
    approvalWait: z.string().describe("Waiting on the provider, e.g. 'None' or '2-6 weeks'"),
    toProduction: z.string().describe("Realistic total before any customer can connect"),
  }),
  canStartToday: z.string().describe("What works right now without any approval (dev/test mode limits)"),
  steps: z.array(Step),
  requirements: z.array(Claim).describe("Things you must have: accounts, URLs, policies, scopes"),
  nuances: z.array(Claim).describe("Gotchas that change the plan: token expiry, rate limits, user caps"),
  blockers: z.array(
    z.object({ problem: z.string(), whatToDo: z.string(), evidence: Evidence, source: z.string() })
  ),
  verification: z
    .array(
      z.object({
        claim: z.string(),
        result: z.enum(["confirmed", "corrected", "unverified"]),
        note: z.string(),
      })
    )
    .describe("What was checked, what changed after checking, and what could not be confirmed"),
  checkedOn: z.string().describe("ISO date"),
});

export type Guide = z.infer<typeof GuideSchema>;
export type LibraryGuide = Guide & { slug: string };
