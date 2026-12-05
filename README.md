# OAuth Setup Guides

**Live demo:** https://oauth-setup-guides-six.vercel.app/  
**Repository:** https://github.com/parallelmiles/oauth-setup-guides

Before an AI agent's users can connect an app like Gmail or Slack, the developer usually has to register an **OAuth app** with that provider and sometimes get it **approved**. This site tells a developer, for any app, how hard that is, how long it takes (including approval waits), what can block them, and which steps an agent can do versus which they must do themselves.

- **Library:** 6 guides checked by hand against official docs: GitHub, Notion (easy), Slack, HubSpot (medium), Salesforce, Gmail (hard).
- **Live research:** type any app name or website. An agent searches the provider's docs, reads them, tests the provider's OAuth endpoints, and returns a guide in the same format within 1-3 minutes.
- **Shareable:** every guide has a link and a "Copy as Markdown" button. Generated guides are stored inside the link itself.

## Run it

```bash
npm install
cp .env.example .env.local   # add your free GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

Library guides work without a key. Live research needs a free `GEMINI_API_KEY` from https://aistudio.google.com/apikey (no card needed). If you'd rather use Claude, leave it empty and set `ANTHROPIC_API_KEY` instead.

**Deploy to Vercel:** import the repo, add `GEMINI_API_KEY` as an environment variable, and deploy. The research route sets `maxDuration = 300` seconds.

## How it works

```
lib/schema.ts              guide format (zod), shared by the library and the agent
lib/library.ts             the 6 hand-checked guides
lib/agent/gemini.ts        research + writing with Gemini (default, free tier)
lib/agent/claude.ts        same two functions with Claude (optional)
lib/agent/probe.ts         tests the provider's OAuth endpoints
app/api/generate/route.ts  runs the 3 steps and streams progress
app/generate/page.tsx      live research page; stores the result in the URL (#g=...)
components/GuideView.tsx   renders any guide
```

Live research runs in three steps and streams progress to the page:

1. **Research.** Gemini (default `gemini-3.5-flash-lite`, free tier; change it with the `GEMINI_MODEL` env var) searches the web with Google Search grounding and writes notes with a source for each fact. It ends with the provider's authorize URL and discovery URL. The server follows Google's grounding redirect links to record the real pages it read.
2. **Try it.** Our server, not the model, calls the authorize endpoint with a fake `client_id` and fetches the OIDC discovery document, then records the responses. This is the part of setup an agent can attempt without an account, and the only basis for a "tested" label.
3. **Write.** A second call turns the notes and test results into the guide schema as strict JSON. Then code checks the labels: "sourced" must link to a page the agent actually read, and "tested" needs a real endpoint test. Anything else becomes "uncertain".

If only `ANTHROPIC_API_KEY` is set, the same steps run on Claude (`claude-opus-5-5`) with web search and web fetch.

## Key decisions

- **Focus on "how long until real customers can connect".** Registering an app is quick almost everywhere. The real unknown is the approval path: reviews, security assessments, install minimums, user caps, and rate limits for unreviewed apps. Each guide leads with difficulty, the three time numbers (hands-on, approval wait, total), and **what works today before approval**, so a developer can start building while they wait.
- **Every claim has an evidence label.** `tested` (we ran it), `sourced` (official doc, linked), `uncertain` (experience, forums or inference). Each guide ends with a "What we checked" table of claims we confirmed, corrected or could not verify.
- **Steps have an owner.** "Agent can do" (research, code, manifests, choosing scopes), "You do" (anything that needs a login, legal or business info, a demo video, or payment), "Wait on provider". This shows where the developer must take over.
- **Varied library.** The 6 apps cover the main kinds of path: no review (GitHub, Notion), optional marketplace review with usage minimums and limits for unlisted apps (Slack, HubSpot), and mandatory security review or assessment (Salesforce AppExchange, Google restricted scopes with CASA).
- **No database.** A generated guide is compressed into the URL fragment, so sharing needs no storage or accounts. The trade-off is long links.
- **Free to run.** Live research uses Gemini's free tier, so anyone can deploy it without paying. Claude is optional.
- **Labels enforced in code, not just in the prompt.** A model can claim a source it never read; the server checks every link and test.
- **Simple code.** One API route, one schema, plain CSS.

## What we verified (sample)

Checked on 2026-12-05 against official docs. Full tables are on each guide page.

| App | Claim | Result |
|---|---|---|
| Gmail | Fake `client_id` on Google's authorize endpoint | **Tested:** 302 redirect to an error page with `invalid_client` "The OAuth client was not found"; discovery document lists the endpoints |
| Gmail | CASA assessment always required | **Corrected:** only when restricted data passes through your servers; repeated every 12 months |
| Gmail | Unverified apps capped at 100 users; testing grants expire after 7 days | Confirmed (Google Cloud help) |
| Slack | Marketplace review takes "a few weeks" | **Corrected:** up to 10 business days preliminary plus up to 10 weeks functional; needs 10 active workspaces first |
| Slack | Non-Marketplace apps rate-limited on message history | Confirmed: 1 request/min and 15 objects since May 29, 2025 |
| Notion | Public integrations need Notion review | **Corrected:** no review to use; review only for a Marketplace listing |
| Salesforce | Create a Connected App | **Corrected:** restricted since Spring '26; use External Client Apps |
| HubSpot | Unlisted apps capped at 25 installs | **Unverified:** not on the official requirements page |
| GitHub, Slack, Notion, HubSpot, Salesforce | Endpoint probes | **Not tested:** our build sandbox's network blocked these hosts. The live agent runs these probes from the deployed server. |

## Limitations

- The agent can't sign in to provider consoles, create real apps, or submit reviews, so it can't confirm the logged-in parts of a setup.
- Published review timelines are maximums or estimates; real queues vary.
- Generated guides are only as good as what the agent finds in 1-3 minutes. Read "uncertain" items as leads.
- Live research status: the first version used Claude, but the API account ran out of credits, so it now uses Gemini's free tier. The Gemini version builds and passes type checks, and the endpoint test step was run locally against Google. A full live Gemini run has not been confirmed yet.
- Gemini's free tier has daily and per-minute limits, and Google may use free-tier data to improve its products. Free-tier keys often have no Google Search quota (we saw this with a new key). Then the agent lists official doc URLs, the server fetches them, and the model reads only pages that really loaded, so "sourced" links are pages the server opened. Pages that fail to load are skipped.
- The live route has no auth or rate limiting, so anyone with the link can use up the daily quota.
- Generated guides are not saved server-side, so there is no shared library of past generations yet. A small KV store would fix this and let generated guides join the library after review.
- Provider rules change. Library guides show the date they were checked.

No credentials are stored in this repository.

