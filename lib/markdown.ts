import type { Guide } from "./schema";

// Plain Markdown copy of a guide, for pasting into a ticket, doc or chat.
export function toMarkdown(g: Guide): string {
  const tag = (e: string, s?: string) => (s ? `[${e}](${s})` : `[${e}]`);
  return [
    `# ${g.name} OAuth setup guide (${g.difficulty})`,
    g.summary,
    `- Hands-on: ${g.time.handsOn}\n- Approval wait: ${g.time.approvalWait}\n- Until customers can connect: ${g.time.toProduction}\n- Register: ${g.appType} at ${g.consoleUrl}`,
    `**Works today:** ${g.canStartToday}`,
    `## Steps`,
    g.steps.map((s, i) => `${i + 1}. **${s.title}** (${s.owner}) ${tag(s.evidence, s.source)}\n   ${s.detail}`).join("\n"),
    `## Requirements`,
    g.requirements.map((r) => `- ${r.text} ${tag(r.evidence, r.source)}`).join("\n"),
    `## Nuances`,
    g.nuances.map((r) => `- ${r.text} ${tag(r.evidence, r.source)}`).join("\n"),
    `## If you get blocked`,
    g.blockers.map((b) => `- **${b.problem}** ${b.whatToDo} ${tag(b.evidence, b.source)}`).join("\n"),
    `## What we checked`,
    g.verification.map((v) => `- ${v.claim}: **${v.result}**. ${v.note}`).join("\n"),
    `_Checked on ${g.checkedOn}._`,
  ].join("\n\n");
}
