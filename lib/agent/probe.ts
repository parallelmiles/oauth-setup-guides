// The part of setup an agent can try without an account: call the provider's
// OAuth endpoints with a fake client ID and record what comes back.
async function probe(url: string): Promise<string> {
  const u = new URL(url);
  // Only public https hosts by name: no IPs, no localhost, no internal names.
  if (u.protocol !== "https:" || !u.hostname.includes(".") || /^[\d.]+$|^\[/.test(u.hostname)) {
    return "skipped (not a public https URL)";
  }
  const res = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(8000) });
  const body = (await res.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 600);
  return `HTTP ${res.status}${res.headers.get("location") ? `, redirects to ${res.headers.get("location")}` : ""}. Body starts: ${body}`;
}

// Reads AUTHORIZE_URL / DISCOVERY_URL from the notes, tests them, and returns a report.
export async function testEndpoints(notes: string, log: (t: string) => void) {
  const pick = (label: string) => notes.match(new RegExp(`${label}:\\s*(https://\\S+)`))?.[1];
  const tests: string[] = [];
  const authorize = pick("AUTHORIZE_URL");
  const discovery = pick("DISCOVERY_URL");
  if (authorize) {
    const u = new URL(authorize);
    u.searchParams.set("client_id", "fake_client_id_for_testing");
    u.searchParams.set("redirect_uri", "https://example.com/callback");
    u.searchParams.set("response_type", "code");
    if (!u.searchParams.has("scope")) u.searchParams.set("scope", "openid");
    tests.push(u.toString());
  }
  if (discovery) tests.push(discovery);

  const lines: string[] = [];
  for (const url of tests) {
    log(`Testing endpoint: ${url}`);
    try {
      lines.push(`[TESTED] GET ${url} -> ${await probe(url)}`);
    } catch (e) {
      lines.push(`Could not test ${url}: ${e instanceof Error ? e.message : e}`);
    }
  }
  return { report: lines.join("\n") || "No endpoints could be tested.", tested: lines.some((l) => l.startsWith("[TESTED]")) };
}
