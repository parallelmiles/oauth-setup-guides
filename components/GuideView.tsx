import type { Guide } from "@/lib/schema";

const OWNER_LABEL = { agent: "Agent can do", you: "You do", provider: "Wait on provider" } as const;

function Badge({ evidence, source }: { evidence: string; source?: string }) {
  const el = <span className={`badge ${evidence}`}>{evidence}</span>;
  return source ? (
    <a href={source} target="_blank" rel="noreferrer" title={source}>
      {el}
    </a>
  ) : (
    el
  );
}

export default function GuideView({ guide }: { guide: Guide }) {
  const agentSteps = guide.steps.filter((s) => s.owner === "agent").length;
  return (
    <article className="guide">
      <header>
        <p className="muted">{guide.category}</p>
        <h1>
          {guide.name} <span className={`level ${guide.difficulty}`}>{guide.difficulty}</span>
        </h1>
        <p className="lead">{guide.summary}</p>
      </header>

      <section className="facts">
        <div><b>Hands-on work</b><span>{guide.time.handsOn}</span></div>
        <div><b>Approval wait</b><span>{guide.time.approvalWait}</span></div>
        <div><b>Until customers can connect</b><span>{guide.time.toProduction}</span></div>
        <div><b>You register</b><span>{guide.appType}</span></div>
      </section>

      <p><b>Why {guide.difficulty}:</b> {guide.difficultyReason}</p>
      <p><b>What works today, before any approval:</b> {guide.canStartToday}</p>
      <p>
        <b>Start here:</b>{" "}
        <a href={guide.consoleUrl} target="_blank" rel="noreferrer">{guide.consoleUrl}</a>
      </p>

      <h2>Steps</h2>
      <p className="muted">
        {agentSteps} of {guide.steps.length} steps can be done by an agent. The rest need you or the provider.
      </p>
      <ol className="steps">
        {guide.steps.map((s, i) => (
          <li key={i}>
            <div className="row">
              <span className={`owner ${s.owner}`}>{OWNER_LABEL[s.owner]}</span>
              <b>{s.title}</b>
              <Badge evidence={s.evidence} source={s.source} />
            </div>
            <p>{s.detail}</p>
          </li>
        ))}
      </ol>

      <h2>Requirements</h2>
      <ul>
        {guide.requirements.map((r, i) => (
          <li key={i}>{r.text} <Badge evidence={r.evidence} source={r.source} /></li>
        ))}
      </ul>

      <h2>Nuances that change your plan</h2>
      <ul>
        {guide.nuances.map((r, i) => (
          <li key={i}>{r.text} <Badge evidence={r.evidence} source={r.source} /></li>
        ))}
      </ul>

      <h2>If you get blocked</h2>
      <ul>
        {guide.blockers.map((b, i) => (
          <li key={i}>
            <b>{b.problem}</b> {b.whatToDo} <Badge evidence={b.evidence} source={b.source} />
          </li>
        ))}
      </ul>

      <h2>What we checked</h2>
      <table>
        <thead><tr><th>Claim</th><th>Result</th><th>Note</th></tr></thead>
        <tbody>
          {guide.verification.map((v, i) => (
            <tr key={i}>
              <td>{v.claim}</td>
              <td><span className={`result ${v.result}`}>{v.result}</span></td>
              <td>{v.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">
        Checked on {guide.checkedOn}. <b>tested</b> = we ran it and saw the result. <b>sourced</b> = official docs (click the
        badge). <b>uncertain</b> = inferred or unconfirmed, so check it yourself.
      </p>
    </article>
  );
}
