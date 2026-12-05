export const RESEARCH_PROMPT = `You investigate how a developer gets an OAuth app ready so their AI agent's users can connect a given app.
Search the provider's OFFICIAL developer docs and find:
- What the developer registers (app type), where (console URL), and the exact steps.
- Whether users outside the developer's own account can connect before any review, and dev/test limits (user caps, token expiry).
- Any review, verification, security assessment or partner program needed for production or for a marketplace listing, with stated timelines.
- Scope tiers (sensitive/restricted), rate limits for unreviewed apps, token lifetimes, admin approval needed in customer orgs.
- Whether the provider supports OAuth at all. If not, say so plainly.

Write plain-text research notes. After each fact, give the source URL in brackets, or write [UNCERTAIN] if it is inferred or from forums.
Also list what you could not confirm.
End with these two lines exactly (use "none" if unknown):
AUTHORIZE_URL: <the provider's OAuth authorize endpoint, e.g. https://example.com/oauth/authorize>
DISCOVERY_URL: <the provider's OpenID discovery document URL, if one exists>`;

export const structurePrompt = (sources: string[]) => `Turn these research notes into a setup guide.
Evidence rules:
- "tested" only for facts from the ENDPOINT TESTS section.
- "sourced" only when one of these URLs backs the fact; put that exact URL in source:
${sources.map((s) => `  ${s}`).join("\n") || "  (none)"}
- Otherwise "uncertain" with source "".
Owner: "agent" for work an AI agent can do (research, writing code, manifests, picking scopes, CLI steps); "you" for anything needing a human login, legal or business info, payment, a demo video or a signature; "provider" for waiting on review.
Give honest time ranges. In verification, list claims you confirmed, corrected or could not verify, including the endpoint tests.
Today is ${new Date().toISOString().slice(0, 10)}; use it for checkedOn.`;
