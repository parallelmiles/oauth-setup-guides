export default function About() {
  return (
    <article className="guide">
      <h1>How this works</h1>
      <h2>The problem</h2>
      <p>
        When your agent's users connect an app like Gmail or Slack, they authorize an <b>OAuth app</b> that you register
        with the provider. Registering is usually quick. Getting it <b>approved for real customers</b> is not: some
        providers need a review, a security assessment, or a minimum number of installs, and some cap users until then.
        The hard part is knowing that before you plan a launch.
      </p>
      <h2>What each guide answers</h2>
      <ul>
        <li><b>Difficulty</b> (easy, medium, hard) and why.</li>
        <li><b>Time</b>: hands-on work, approval wait, and total until customers can connect.</li>
        <li><b>What works today</b> without approval, so you can start building.</li>
        <li><b>Steps</b>, each labeled: an agent can do it, you must do it, or you wait on the provider.</li>
        <li><b>Requirements, nuances and blockers</b>, each with an evidence label.</li>
        <li><b>What we checked</b>: claims we confirmed, corrected, or could not verify.</li>
      </ul>
      <h2>Evidence labels</h2>
      <ul>
        <li><span className="badge tested">tested</span> We ran something and saw the result, such as calling the provider's authorize endpoint with a fake client ID.</li>
        <li><span className="badge sourced">sourced</span> Official documentation says so. Click the badge for the page.</li>
        <li><span className="badge uncertain">uncertain</span> From experience, forums or inference. Check it yourself.</li>
      </ul>
      <h2>Live research</h2>
      <p>
        For an app outside the library, an agent searches the web, reads the provider's docs, and probes the OAuth
        endpoints without credentials. A second pass turns its notes into the same guide format and applies the evidence
        rules. The guide is saved in the link, so you can share it right away.
      </p>
      <h2>Limits</h2>
      <p>
        The agent cannot sign in to provider consoles, create real apps, or submit reviews, so those steps stay with you.
        Timelines are what providers publish; real queues vary.
      </p>
    </article>
  );
}
