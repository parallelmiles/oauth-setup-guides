import type { LibraryGuide } from "./schema";

// Hand-checked guides. Each claim says whether it was tested, sourced (with link) or is uncertain.
// Checked on 2026-12-05. Provider rules change, so re-check before relying on dates or numbers.

const CHECKED = "2026-12-05";

export const library: LibraryGuide[] = [
  {
    slug: "github",
    name: "GitHub",
    website: "https://github.com",
    category: "Developer tools",
    summary:
      "Register a GitHub App (preferred) or an OAuth App in your account or org settings. There is no provider review to start connecting users; the main decision is GitHub App vs OAuth App.",
    difficulty: "easy",
    difficultyReason: "Self-serve, no review, credentials in minutes. Only org owner policies can slow adoption.",
    appType: "GitHub App (recommended) or OAuth App",
    consoleUrl: "https://github.com/settings/apps/new",
    time: { handsOn: "15-30 min", approvalWait: "None", toProduction: "Same day" },
    canStartToday:
      "Everything. Any GitHub user can authorize your app as soon as it is created. Marketplace listing is optional and only needed for discovery or billing.",
    steps: [
      {
        title: "Choose GitHub App vs OAuth App",
        detail:
          "GitHub Apps get fine-grained permissions and only the repos the user picks. OAuth Apps get broad scopes like `repo` across everything the user can see. Pick GitHub App unless you need to act as the user everywhere.",
        owner: "agent",
        evidence: "sourced",
        source: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/differences-between-github-apps-and-oauth-apps",
      },
      {
        title: "Create the app",
        detail:
          "Settings → Developer settings → GitHub Apps → New. Set name, homepage URL, callback URL, and the permissions you need. An agent can pre-fill a manifest; a human must click Create while signed in.",
        owner: "you",
        evidence: "sourced",
        source: "https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app",
      },
      {
        title: "Generate client secret (and private key for GitHub Apps)",
        detail: "Copy the client ID, generate a client secret, and for server-to-server calls download a private key. Store them in your secrets manager.",
        owner: "you",
        evidence: "sourced",
        source: "https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/about-authentication-with-a-github-app",
      },
      {
        title: "Wire up the OAuth flow and test with your own account",
        detail: "Implement authorize → callback → token exchange, then connect your own account end to end. An agent can write and run this code.",
        owner: "agent",
        evidence: "sourced",
        source: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps",
      },
    ],
    requirements: [
      { text: "A GitHub account or organization to own the app.", evidence: "sourced", source: "https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app" },
      { text: "A public callback URL (localhost works for development).", evidence: "sourced", source: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps" },
    ],
    nuances: [
      {
        text: "GitHub App installation tokens expire after about 1 hour. User tokens from GitHub Apps can expire after 8 hours and must be refreshed with a refresh token. Build refresh logic from day one.",
        evidence: "sourced",
        source: "https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/refreshing-user-access-tokens",
      },
      {
        text: "If an organization has OAuth app access restrictions on, members cannot authorize an OAuth App until an org owner approves it. GitHub Apps are not subject to that policy, but installing on an org still needs owner approval for org-level permissions.",
        evidence: "sourced",
        source: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/differences-between-github-apps-and-oauth-apps",
      },
    ],
    blockers: [
      {
        problem: "Users in a company org get 'access restricted' or a pending request.",
        whatToDo: "Ask the user to request approval from their org owner, or switch to a GitHub App so admins can install it on selected repos.",
        evidence: "sourced",
        source: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/differences-between-github-apps-and-oauth-apps",
      },
    ],
    verification: [
      { claim: "GitHub prefers GitHub Apps over OAuth Apps", result: "confirmed", note: "Docs state 'In general, GitHub Apps are preferred over OAuth apps.'" },
      { claim: "No review is needed before users can connect", result: "confirmed", note: "No review step exists in the registration docs; review applies only to Marketplace listings." },
      { claim: "Authorize endpoint rejects an unknown client_id", result: "unverified", note: "Our probe was blocked by the sandbox network, so this was not tested." },
    ],
    checkedOn: CHECKED,
  },

  {
    slug: "notion",
    name: "Notion",
    website: "https://www.notion.so",
    category: "Productivity",
    summary:
      "Create a public connection (OAuth) in Notion's developer portal. No review is needed to let any workspace connect; review only applies if you want a Marketplace listing.",
    difficulty: "easy",
    difficultyReason: "Self-serve with no approval, but some creation choices are permanent.",
    appType: "Notion public connection (OAuth integration)",
    consoleUrl: "https://www.notion.so/profile/integrations",
    time: { handsOn: "15-30 min", approvalWait: "None (Marketplace listing needs a security review)", toProduction: "Same day" },
    canStartToday: "Any workspace can authorize the connection once you set 'Installable in: Any workspace'.",
    steps: [
      {
        title: "Create a new connection with OAuth",
        detail: "In the developer portal choose New connection, set Authentication method to OAuth, add redirect URIs, and set Installable in to Any workspace.",
        owner: "you",
        evidence: "sourced",
        source: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview",
      },
      {
        title: "Pick capabilities and copy credentials",
        detail: "On the Configuration tab, choose read/update/insert content and user info capabilities, then copy the OAuth client ID and secret.",
        owner: "you",
        evidence: "sourced",
        source: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview",
      },
      {
        title: "Build the auth flow and handle the page picker",
        detail: "Users choose which pages to share during consent. Your app only sees those pages, so design an empty state that asks users to share more.",
        owner: "agent",
        evidence: "sourced",
        source: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview",
      },
    ],
    requirements: [
      { text: "A Notion workspace to act as the development workspace.", evidence: "sourced", source: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview" },
      { text: "A redirect URI you control.", evidence: "sourced", source: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview" },
    ],
    nuances: [
      {
        text: "The development workspace and the installation scope cannot be changed after creation. Choosing a limited set of workspaces means a new connection later if you want a Marketplace listing.",
        evidence: "sourced",
        source: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview",
      },
      {
        text: "Access is per user: each workspace member who wants to use your app must authorize it themselves.",
        evidence: "sourced",
        source: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview",
      },
      {
        text: "Older guides say a privacy policy, terms URL and support email are required to make an integration public. The current portal page does not list them, so have them ready anyway.",
        evidence: "uncertain",
        source: "",
      },
    ],
    blockers: [
      {
        problem: "API returns 'object not found' for pages the user can see in Notion.",
        whatToDo: "The page was not shared with your connection. Ask the user to add it via the page picker or the page's Connections menu.",
        evidence: "uncertain",
        source: "",
      },
    ],
    verification: [
      { claim: "Public integrations need Notion review", result: "corrected", note: "We first assumed a review. Docs say no review to use; review only to list on the Marketplace." },
      { claim: "Privacy policy and terms required to go public", result: "unverified", note: "Common in older guides, not in the current docs page." },
    ],
    checkedOn: CHECKED,
  },

  {
    slug: "slack",
    name: "Slack",
    website: "https://slack.com",
    category: "Communication",
    summary:
      "Create a Slack app and turn on public distribution. Any workspace can install it without review, but unlisted commercial apps get very low limits on reading message history. Marketplace review takes weeks and needs 10 active workspaces first.",
    difficulty: "medium",
    difficultyReason: "Setup is quick, but production use of message history effectively needs Marketplace approval, which has a usage bar and a long queue.",
    appType: "Slack app with OAuth v2 (distributed)",
    consoleUrl: "https://api.slack.com/apps",
    time: { handsOn: "30-60 min", approvalWait: "Marketplace: up to 10 business days preliminary + up to 10 weeks functional review", toProduction: "Same day unlisted; 2-3+ months listed" },
    canStartToday: "Install in your own workspace and other workspaces via public distribution. Reading channel history is capped at 1 request/minute for new non-Marketplace commercial apps.",
    steps: [
      {
        title: "Create the app from a manifest",
        detail: "At api.slack.com/apps choose 'From a manifest'. An agent can write the manifest (scopes, redirect URLs, events); a human pastes it and clicks Create.",
        owner: "agent",
        evidence: "uncertain",
        source: "",
      },
      {
        title: "Turn on public distribution",
        detail: "Under Manage Distribution, complete the checklist (remove hard-coded tokens, use HTTPS redirect URLs) and activate public distribution.",
        owner: "you",
        evidence: "uncertain",
        source: "",
      },
      {
        title: "Reach 10 active workspaces",
        detail: "Before you can submit to the Marketplace, the app must be installed on 10+ workspaces active in the past 28 days.",
        owner: "you",
        evidence: "sourced",
        source: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide",
      },
      {
        title: "Submit for Marketplace review",
        detail: "Provide a demo video (install, OAuth, use, uninstall), test accounts, and a justification for every scope.",
        owner: "you",
        evidence: "sourced",
        source: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide",
      },
      {
        title: "Wait for preliminary and functional review",
        detail: "Preliminary feedback can take up to 10 business days. Functional review can take up to 10 weeks for new apps.",
        owner: "provider",
        evidence: "sourced",
        source: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide",
      },
    ],
    requirements: [
      { text: "10+ active workspaces before Marketplace submission.", evidence: "sourced", source: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide" },
      { text: "Demo video and test accounts for reviewers.", evidence: "sourced", source: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide" },
      { text: "A Slack workspace to develop in.", evidence: "uncertain", source: "" },
    ],
    nuances: [
      {
        text: "Since May 29, 2025, new non-Marketplace commercial apps are limited to 1 request/minute and 15 objects per call on conversations.history and conversations.replies. Internal apps and Marketplace apps keep higher limits.",
        evidence: "sourced",
        source: "https://docs.slack.dev/changelog/2025/05/29/rate-limit-changes-for-non-marketplace-apps",
      },
      {
        text: "Legacy and restricted scopes are not accepted in Marketplace review. Only request scopes for features that already exist.",
        evidence: "sourced",
        source: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide",
      },
      {
        text: "Once listed, the live version is locked. New scopes need a resubmission and may need a staging copy of the app.",
        evidence: "sourced",
        source: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide",
      },
      {
        text: "If you only need to act on Slack messages for a few customers, a managed OAuth app from an integration platform may avoid this path; Composio, for example, documents an approved Slack app.",
        evidence: "sourced",
        source: "https://docs.composio.dev/toolkits/managed-auth",
      },
    ],
    blockers: [
      {
        problem: "Your agent can't read enough message history (rate limited).",
        whatToDo: "Use the Events API to receive new messages instead of polling, ask customers to build an internal app, or plan for Marketplace listing.",
        evidence: "uncertain",
        source: "",
      },
      {
        problem: "Submission blocked: fewer than 10 active workspaces.",
        whatToDo: "Run a design-partner program and get customers to install the unlisted app first.",
        evidence: "sourced",
        source: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide",
      },
    ],
    verification: [
      { claim: "Review takes 'a few weeks'", result: "corrected", note: "Docs say up to 10 business days preliminary and up to 10 weeks functional review." },
      { claim: "Non-Marketplace apps are rate limited on history", result: "confirmed", note: "1 req/min and 15 objects since May 29, 2025 for new apps and new installs." },
      { claim: "Manifest and distribution steps", result: "unverified", note: "From experience; we did not create a Slack app during this check." },
    ],
    checkedOn: CHECKED,
  },

  {
    slug: "hubspot",
    name: "HubSpot",
    website: "https://www.hubspot.com",
    category: "CRM",
    summary:
      "Create a public app in a free HubSpot developer account. Customers can install it via OAuth without review. Listing on the App Marketplace needs 3 active installs and a review of up to ~60 days.",
    difficulty: "medium",
    difficultyReason: "Setup is free and self-serve; listing has an install bar and a review with strict scope rules.",
    appType: "HubSpot public app (OAuth)",
    consoleUrl: "https://developers.hubspot.com/get-started",
    time: { handsOn: "30-60 min", approvalWait: "Optional listing: initial review within 10 business days, full process up to 60 days", toProduction: "Same day unlisted" },
    canStartToday: "Install in a test account and in customers' accounts with an install link. Some HubSpot docs mention a cap on installs for unlisted apps; check before scaling.",
    steps: [
      {
        title: "Create a developer account",
        detail: "Sign up for a free developer account; it also gives you test accounts.",
        owner: "you",
        evidence: "uncertain",
        source: "",
      },
      {
        title: "Create the app and set scopes and redirect URL",
        detail: "HubSpot's newer developer platform defines apps as projects in code with the HubSpot CLI, which an agent can author. Request only the scopes you use.",
        owner: "agent",
        evidence: "uncertain",
        source: "",
      },
      {
        title: "Get 3 active installs before listing",
        detail: "3 unique, unaffiliated production accounts with app activity in the past 30 days.",
        owner: "you",
        evidence: "sourced",
        source: "https://developers.hubspot.com/docs/apps/developer-platform/list-apps/listing-your-app/app-marketplace-listing-requirements",
      },
      {
        title: "Submit the listing and wait for review",
        detail: "Initial review within 10 business days; full review and feedback up to 60 days. Only one app can be in review at a time.",
        owner: "provider",
        evidence: "sourced",
        source: "https://developers.hubspot.com/docs/apps/developer-platform/list-apps/listing-your-app/app-marketplace-listing-requirements",
      },
    ],
    requirements: [
      { text: "OAuth must be the app's only auth method for a listed app.", evidence: "sourced", source: "https://developers.hubspot.com/docs/apps/developer-platform/list-apps/listing-your-app/app-marketplace-listing-requirements" },
      { text: "Privacy policy, terms of service, setup docs and support contact for the listing.", evidence: "sourced", source: "https://developers.hubspot.com/docs/apps/developer-platform/list-apps/listing-your-app/app-marketplace-listing-requirements" },
      { text: "You must use every scope you request.", evidence: "sourced", source: "https://developers.hubspot.com/docs/apps/developer-platform/list-apps/listing-your-app/app-marketplace-listing-requirements" },
    ],
    nuances: [
      {
        text: "AI connectors listed on the marketplace must use user-level permissions or be built with HubSpot's MCP server. This matters for agent builders.",
        evidence: "sourced",
        source: "https://developers.hubspot.com/docs/apps/developer-platform/list-apps/listing-your-app/app-marketplace-listing-requirements",
      },
      {
        text: "Branding rules: don't combine HubSpot's name or logo with your app's name.",
        evidence: "sourced",
        source: "https://developers.hubspot.com/docs/apps/developer-platform/list-apps/listing-your-app/app-marketplace-listing-requirements",
      },
      {
        text: "Access tokens are short-lived (around 30 minutes) and must be refreshed.",
        evidence: "uncertain",
        source: "",
      },
    ],
    blockers: [
      {
        problem: "Listing rejected for unused or excessive scopes.",
        whatToDo: "Remove every scope the app does not call, then resubmit.",
        evidence: "sourced",
        source: "https://developers.hubspot.com/docs/apps/developer-platform/list-apps/listing-your-app/app-marketplace-listing-requirements",
      },
    ],
    verification: [
      { claim: "Listing needs 3 active installs", result: "confirmed", note: "Unaffiliated accounts with activity in the past 30 days." },
      { claim: "Unlisted apps are capped at 25 installs", result: "unverified", note: "Seen in community posts; not on the official requirements page we read." },
      { claim: "Review timeline", result: "confirmed", note: "10 business days initial, up to 60 days full." },
    ],
    checkedOn: CHECKED,
  },

  {
    slug: "salesforce",
    name: "Salesforce",
    website: "https://www.salesforce.com",
    category: "CRM",
    summary:
      "Create an External Client App (the replacement for Connected Apps) in a Salesforce org. That works for your own org quickly, but serving many customer orgs means packaging the app, and AppExchange distribution needs a paid security review of 4-6+ weeks.",
    difficulty: "hard",
    difficultyReason: "Org-scoped model, a platform change in progress (Connected Apps restricted), and a long security review for distribution.",
    appType: "External Client App (formerly Connected App)",
    consoleUrl: "https://developer.salesforce.com/signup",
    time: { handsOn: "1-3 hours", approvalWait: "AppExchange security review: ~1-2 weeks verification + 3-4 weeks test", toProduction: "Same day in one org; 1-3 months for AppExchange" },
    canStartToday: "A free Developer Edition org lets you create an External Client App and test OAuth with your own users.",
    steps: [
      {
        title: "Get a Developer Edition org",
        detail: "Sign up for a free org to build and test in.",
        owner: "you",
        evidence: "uncertain",
        source: "",
      },
      {
        title: "Create an External Client App",
        detail: "Setup → App Manager → New External Client App. Enable OAuth, set the callback URL, and select scopes such as api and refresh_token/offline_access.",
        owner: "you",
        evidence: "sourced",
        source: "https://developer.salesforce.com/docs/platform/sfdx-dev/guide/sfdx-dev-auth-eca.html",
      },
      {
        title: "Copy the consumer key and secret",
        detail: "External Client App Manager → your app → Settings → OAuth Settings → Consumer Key and Secret. Salesforce emails a verification code first.",
        owner: "you",
        evidence: "sourced",
        source: "https://developer.salesforce.com/docs/platform/sfdx-dev/guide/sfdx-dev-auth-eca.html",
      },
      {
        title: "Set OAuth policies",
        detail: "Decide who may use the app (all users vs admin-approved) and how long refresh tokens last.",
        owner: "you",
        evidence: "sourced",
        source: "https://developer.salesforce.com/docs/platform/sfdx-dev/guide/sfdx-dev-auth-eca.html",
      },
      {
        title: "For many customer orgs: package and pass security review",
        detail: "To list on AppExchange, submit for security review: verification 1-2 weeks, first test 3-4 weeks, resubmissions 2-3 weeks. A fee applies except for free apps.",
        owner: "provider",
        evidence: "sourced",
        source: "https://developer.salesforce.com/docs/atlas.en-us.packagingGuide.meta/packageGuide/security_review_how_it_works.htm",
      },
    ],
    requirements: [
      { text: "A Salesforce org (Developer Edition is free).", evidence: "uncertain", source: "" },
      { text: "Salesforce partner program enrollment for AppExchange listing.", evidence: "uncertain", source: "" },
      { text: "Required security scans (e.g. Source Code Scanner) for the review.", evidence: "sourced", source: "https://developer.salesforce.com/docs/atlas.en-us.packagingGuide.meta/packageGuide/security_review_how_it_works.htm" },
    ],
    nuances: [
      {
        text: "Creating new Connected Apps is restricted as of Spring '26. Use External Client Apps; existing Connected Apps keep working.",
        evidence: "sourced",
        source: "https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/intro_oauth_and_connected_apps.htm",
      },
      {
        text: "Many older tutorials and integration platforms still describe Connected Apps. Expect screenshots that no longer match.",
        evidence: "uncertain",
        source: "",
      },
      {
        text: "Customer admins may restrict the app to admin-approved users, so end users can be blocked until an admin acts.",
        evidence: "sourced",
        source: "https://developer.salesforce.com/docs/platform/sfdx-dev/guide/sfdx-dev-auth-eca.html",
      },
      {
        text: "Sandbox orgs use test.salesforce.com for login instead of login.salesforce.com.",
        evidence: "uncertain",
        source: "",
      },
    ],
    blockers: [
      {
        problem: "Tutorial says 'New Connected App' but the button is missing or blocked.",
        whatToDo: "Create an External Client App instead; Salesforce Support can enable a new Connected App if you truly need one.",
        evidence: "sourced",
        source: "https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/intro_oauth_and_connected_apps.htm",
      },
      {
        problem: "Security review fails.",
        whatToDo: "Fix every instance of each flagged issue type, rerun the required scans, then resubmit (2-3 weeks).",
        evidence: "sourced",
        source: "https://developer.salesforce.com/docs/atlas.en-us.packagingGuide.meta/packageGuide/security_review_how_it_works.htm",
      },
    ],
    verification: [
      { claim: "Create a Connected App", result: "corrected", note: "Restricted since Spring '26; guide now uses External Client Apps." },
      { claim: "Security review timeline", result: "confirmed", note: "1-2 weeks verification, 3-4 weeks first test." },
      { claim: "API-only integrations without a package need security review", result: "unverified", note: "Docs say API solutions on AppExchange must pass review, but not whether every unlisted connected integration does." },
    ],
    checkedOn: CHECKED,
  },

  {
    slug: "gmail",
    name: "Gmail (Google Workspace)",
    website: "https://workspace.google.com",
    category: "Email",
    summary:
      "Create an OAuth client in Google Cloud. Reading or changing mail uses restricted scopes, so going public needs Google's restricted-scope verification and, if data touches your servers, a yearly CASA security assessment. Expect weeks to months.",
    difficulty: "hard",
    difficultyReason: "Restricted scopes trigger verification plus a third-party security assessment, with hard user caps until approved.",
    appType: "Google Cloud OAuth 2.0 client + OAuth consent screen",
    consoleUrl: "https://console.cloud.google.com/apis/credentials",
    time: { handsOn: "1-2 hours setup; days of prep for verification", approvalWait: "Several weeks (verification) plus the security assessment", toProduction: "1-3+ months" },
    canStartToday: "Testing mode with up to 100 listed test users. Their grants expire after 7 days, so it's only for development and pilots.",
    steps: [
      {
        title: "Create a Google Cloud project and enable the Gmail API",
        detail: "An agent with gcloud access can do this; otherwise click through the console.",
        owner: "agent",
        evidence: "uncertain",
        source: "",
      },
      {
        title: "Configure the consent screen (audience, branding, scopes)",
        detail: "Choose External for customers outside your org. Add app name, logo, support email, home page, privacy policy, and authorized domains.",
        owner: "you",
        evidence: "sourced",
        source: "https://support.google.com/cloud/answer/15549945",
      },
      {
        title: "Pick the narrowest scope",
        detail: "gmail.send is sensitive (lighter review). gmail.readonly, gmail.modify, gmail.compose, gmail.metadata and https://mail.google.com/ are restricted.",
        owner: "agent",
        evidence: "sourced",
        source: "https://developers.google.com/workspace/gmail/api/auth/scopes",
      },
      {
        title: "Create the OAuth client ID and test with test users",
        detail: "Create a Web application client, add redirect URIs, and add up to 100 test users.",
        owner: "you",
        evidence: "sourced",
        source: "https://support.google.com/cloud/answer/15549945",
      },
      {
        title: "Verify your domain and submit for verification",
        detail: "Verify domain ownership in Search Console, record a demo video showing each scope in use, and submit.",
        owner: "you",
        evidence: "sourced",
        source: "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification",
      },
      {
        title: "Complete the CASA security assessment",
        detail: "Required if restricted data is stored or passes through your servers. Done with a Google-approved assessor and repeated at least every 12 months.",
        owner: "you",
        evidence: "sourced",
        source: "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification",
      },
      {
        title: "Wait for Google's decision",
        detail: "Restricted-scope verification 'can potentially take several weeks'. Brand verification alone is usually 2-3 business days.",
        owner: "provider",
        evidence: "sourced",
        source: "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification",
      },
    ],
    requirements: [
      { text: "A verified domain, public home page and privacy policy that explains Google user data use.", evidence: "sourced", source: "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification" },
      { text: "A security assessment from a Google-approved CASA assessor when you handle restricted data server-side.", evidence: "sourced", source: "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification" },
      { text: "A demo video showing the OAuth flow and use of each scope.", evidence: "uncertain", source: "" },
    ],
    nuances: [
      {
        text: "Unverified apps are capped at 100 new users over the project's lifetime, and the cap can't be reset.",
        evidence: "sourced",
        source: "https://support.google.com/cloud/answer/15549945",
      },
      {
        text: "In Testing status, authorizations (and refresh tokens) expire after 7 days.",
        evidence: "sourced",
        source: "https://support.google.com/cloud/answer/15549945",
      },
      {
        text: "Exceptions: personal use, internal-only apps in a Workspace org (Internal user type), and dev/test projects don't need verification.",
        evidence: "sourced",
        source: "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification",
      },
      {
        text: "The 'Personal' audience type is permanent and can't be switched to External later.",
        evidence: "sourced",
        source: "https://support.google.com/cloud/answer/15549945",
      },
      {
        text: "Adding a new restricted scope later can trigger a new assessment.",
        evidence: "sourced",
        source: "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification",
      },
      {
        text: "Google's authorize endpoint answers an unknown client with a redirect to an error page ('The OAuth client was not found'), so a typo in the client ID shows up immediately.",
        evidence: "tested",
        source: "https://accounts.google.com/.well-known/openid-configuration",
      },
    ],
    blockers: [
      {
        problem: "Users see 'Google hasn't verified this app' or you hit the 100-user cap.",
        whatToDo: "Submit for verification early; meanwhile limit pilots to test users or customers who set the app as internal/trusted in their Workspace admin console.",
        evidence: "sourced",
        source: "https://support.google.com/cloud/answer/15549945",
      },
      {
        problem: "Verification stalls with no reply.",
        whatToDo: "Reply on the verification email thread; community reports show long silences. Check that the demo video covers every scope.",
        evidence: "uncertain",
        source: "https://discuss.google.dev/t/proveerai-oauth-verification-pending-since-august-28-no-trust-safety-email-or-status-update/408431",
      },
    ],
    verification: [
      { claim: "Gmail read access is restricted", result: "confirmed", note: "gmail.readonly and gmail.modify are on the restricted list; gmail.send is sensitive." },
      { claim: "Authorize endpoint and discovery document", result: "confirmed", note: "Tested: discovery doc lists the authorize/token endpoints; a fake client_id returns invalid_client 'The OAuth client was not found'." },
      { claim: "CASA is always required", result: "corrected", note: "Only when restricted data is accessed from or through your servers." },
      { claim: "Verification takes 4-6 weeks", result: "unverified", note: "Google only says 'several weeks'; real timelines vary." },
    ],
    checkedOn: CHECKED,
  },
];

export const getGuide = (slug: string) => library.find((g) => g.slug === slug);
