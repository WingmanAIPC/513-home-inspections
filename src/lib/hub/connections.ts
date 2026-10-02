// What the hub knows about each tool Andy and Cheryl mentioned, and an honest
// label for how connected it really is today:
//   live   – working in this build, nothing to do
//   manual – works today through copy and paste
//   setup  – needs an account connection or a conversation before it can work

export type ConnectionStatus = "live" | "manual" | "setup";

export type Tool = {
  id: string;
  name: string;
  group: "Inspection software" | "Lead sources" | "AI assistants" | "Email and calendar";
  what: string;
  today: string;
  next?: string;
  status: ConnectionStatus;
  action?: { label: string; href: string };
};

export const tools: Tool[] = [
  {
    id: "spectora",
    name: "Spectora",
    group: "Inspection software",
    what: "Online scheduler, agreements, reports and payments.",
    today: "The Book buttons on the new website open your Spectora scheduler. Every saved inspection produces an order you can paste into Spectora.",
    next: "Automatic two-way sync depends on what Spectora's API and automation plan allow for your account. Worth one call to their support.",
    status: "manual",
    action: { label: "Open Spectora", href: "https://app.spectora.com" },
  },
  {
    id: "isn",
    name: "ISN",
    group: "Inspection software",
    what: "Inspection Support Network: scheduling and order management.",
    today: "Not connected. First step is a walkthrough of what you use ISN for alongside Spectora, so the hub does not duplicate it.",
    status: "setup",
  },
  {
    id: "scribeware",
    name: "Scribeware",
    group: "Inspection software",
    what: "Report writing software.",
    today: "Not connected. Needs the same walkthrough: which reports are written here and which in Spectora.",
    status: "setup",
  },
  {
    id: "hive",
    name: "Hive",
    group: "Inspection software",
    what: "Mentioned as part of your current toolset.",
    today: "Not connected. To confirm what you use it for before deciding whether it should feed the hub.",
    status: "setup",
  },
  {
    id: "website",
    name: "Website request form",
    group: "Lead sources",
    what: "The call-back form on the Book and Contact pages.",
    today: "Requests appear in the Lead inbox on this device. To reach both of you on any device, the form needs a database or a delivery webhook.",
    next: "Set LEAD_WEBHOOK_URL to forward each request to email, text or a Zap.",
    status: "manual",
    action: { label: "Open lead inbox", href: "/hub/leads" },
  },
  {
    id: "google",
    name: "Google Business Profile",
    group: "Lead sources",
    what: "Your reviews, calls and messages from Google Search and Maps.",
    today: "Not connected. Add Google leads by hand with the source set to Google Business so the source chart stays accurate.",
    next: "Connecting the profile would bring in new reviews and let review requests link straight to the review form.",
    status: "setup",
  },
  {
    id: "angi",
    name: "Angi",
    group: "Lead sources",
    what: "Leads from Angi (formerly Angie's List).",
    today: "Add Angi leads by hand with the source set to Angi. The Overview then shows how many become paid inspections.",
    status: "manual",
    action: { label: "Add a lead", href: "/hub/leads" },
  },
  {
    id: "plaud",
    name: "Plaud",
    group: "AI assistants",
    what: "Records calls and walkthroughs and turns them into transcripts and summaries.",
    today: "Paste a Plaud note into New inspection and the order form fills itself in.",
    next: "Plaud can export notes automatically. Sending them straight to the hub is a small follow-up build.",
    status: "manual",
    action: { label: "Try it", href: "/hub/inspections/new" },
  },
  {
    id: "claude",
    name: "Claude",
    group: "AI assistants",
    what: "Reads call notes and drafts replies, follow-ups and review requests inside the hub.",
    today: "Add an Anthropic API key and the hub uses Claude. Without one it falls back to a basic reader and message templates.",
    status: "setup",
  },
  {
    id: "grok",
    name: "Grok",
    group: "AI assistants",
    what: "Cheryl's assistant for questions, drafting and research.",
    today: "Copy the weekly brief below and paste it into Grok to ask about the week, the pipeline or what to follow up on.",
    next: "A scheduled brief sent to Grok each Monday needs an xAI API key.",
    status: "manual",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    group: "AI assistants",
    what: "General-purpose assistant.",
    today: "Works the same way: paste the weekly brief or a prompt from the AI Academy playbook.",
    status: "manual",
  },
  {
    id: "gmail",
    name: "Gmail",
    group: "Email and calendar",
    what: "513homeinspections@gmail.com",
    today: "Drafts open in your own Mail app with the text filled in. The hub does not read or send email.",
    next: "Connecting Gmail would let new enquiries land in the Lead inbox automatically.",
    status: "setup",
  },
  {
    id: "calendar",
    name: "Google Calendar",
    group: "Email and calendar",
    what: "Andy's day on his phone.",
    today: "Not connected. The Schedule screen is the hub's own calendar for now.",
    next: "A one-way feed from the hub to Google Calendar is the simplest first step.",
    status: "setup",
  },
];

export type Flow = { id: string; from: string; to: string; title: string; detail: string; status: ConnectionStatus; href?: string };

export const flows: Flow[] = [
  { id: "plaud-intake", from: "Plaud note", to: "Inspection order", title: "Call note to order form", detail: "Paste the transcript; client, property, services and access notes are filled in for review.", status: "manual", href: "/hub/inspections/new" },
  { id: "order-spectora", from: "Inspection order", to: "Spectora", title: "Order to Spectora", detail: "Each saved inspection has a formatted order ready to paste into Spectora.", status: "manual", href: "/hub/inspections" },
  { id: "lead-reply", from: "New lead", to: "Reply draft", title: "First reply in one tap", detail: "Open a lead and get a reply you can edit and send from your own phone.", status: "live", href: "/hub/leads" },
  { id: "review", from: "Report delivered", to: "Review request", title: "Ask for the review", detail: "Jobs with a delivered report and no review request are queued with a draft message.", status: "live", href: "/hub/inspections?filter=review" },
  { id: "agent", from: "Agent referral", to: "Thank-you draft", title: "Thank the agent", detail: "Every referred job offers a short thank-you for the agent who sent it.", status: "live", href: "/hub/inspections" },
  { id: "brief", from: "Hub data", to: "Grok / Claude / ChatGPT", title: "Weekly brief for your AI", detail: "One button copies the week's schedule, open leads and numbers, with contact details left out.", status: "manual" },
  { id: "missed-call", from: "Missed call", to: "Text back", title: "Missed-call text back", detail: "Reply to missed calls with the booking link automatically. Needs your phone provider connected.", status: "setup" },
  { id: "lead-alert", from: "Website form", to: "Cheryl's phone", title: "Instant lead alert", detail: "Text Cheryl the moment a request comes in. Needs a delivery webhook.", status: "setup" },
];

export const statusCopy: Record<ConnectionStatus, { label: string; className: string }> = {
  live: { label: "Working now", className: "bg-tint-mint text-[#11603f]" },
  manual: { label: "Copy and paste", className: "bg-tint-blue text-navy" },
  setup: { label: "Needs setup", className: "bg-tint-sand text-muted" },
};
