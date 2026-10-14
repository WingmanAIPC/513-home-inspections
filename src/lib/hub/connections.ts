// What the hub knows about each tool Andy and Cheryl mentioned, with an honest
// label for how connected it really is today:
//   live   – working in this build, nothing to do
//   manual – works today by pasting, dropping a file or exporting one
//   setup  – needs an account connection or a conversation before it can work

export type ConnectionStatus = "live" | "manual" | "setup";

export type Tool = {
  id: string;
  name: string;
  group: "Inspection software" | "Lead sources" | "AI assistants" | "Email and calendar";
  what: string;
  today: string;
  /** How the connection is made, in three or four words. */
  method: string;
  /** How to use or set up the connection. */
  steps: string[];
  /** What leaves the hub through this connection. */
  sends: string[];
  /** What this connection can never see or do. */
  never: string[];
  next?: string;
  status: ConnectionStatus;
  /** Overrides the generic status wording when it would mislead. */
  statusLabel?: string;
  action?: { label: string; href: string };
};

export const tools: Tool[] = [
  {
    id: "spectora",
    name: "Spectora",
    group: "Inspection software",
    what: "Online scheduler, agreements, reports and payments.",
    today: "The Book buttons on the website open your Spectora scheduler. Documents → Spectora turns a walkthrough into notes you copy into the report. Spectora has no way for the hub to write the report itself.",
    method: "Copy and paste",
    steps: [
      "Open Documents and choose Spectora.",
      "Pick the inspection, then review the notes.",
      "Copy them and paste into that inspection in Spectora.",
    ],
    sends: ["The notes you copy: property, people, areas walked, findings and photo names"],
    never: ["The hub cannot read or change anything inside Spectora", "No Spectora password is stored here"],
    next: "Automatic two-way sync depends on what Spectora's API and automation plan allow for your account. Worth one call to their support.",
    status: "manual",
    action: { label: "Open the notes", href: "/hub/documents?tab=spectora" },
  },
  {
    id: "isn",
    name: "ISN",
    group: "Inspection software",
    what: "Inspection Support Network: scheduling and order management.",
    today: "Not connected. If ISN can export your agents or clients as a spreadsheet, drop that file into the Smart inbox to bring them in.",
    method: "Needs a walkthrough",
    steps: [
      "Walk through what you use ISN for today alongside Spectora.",
      "Decide whether the hub should replace it, feed it or leave it alone.",
      "Meanwhile, export contacts from ISN as a CSV file and drop it into the Smart inbox.",
    ],
    sends: ["Nothing"],
    never: ["Nothing is shared with ISN"],
    status: "setup",
  },
  {
    id: "scribeware",
    name: "Scribeware",
    group: "Inspection software",
    what: "Report writing software.",
    today: "Not connected. Needs the same walkthrough: which reports are written here and which in Spectora.",
    method: "Needs a walkthrough",
    steps: ["Walk through which reports you write in Scribeware.", "Decide what, if anything, the hub should pass to it."],
    sends: ["Nothing"],
    never: ["Nothing is shared with Scribeware"],
    status: "setup",
  },
  {
    id: "hive",
    name: "Hive",
    group: "Inspection software",
    what: "Mentioned as part of your current toolset.",
    today: "Not connected. To confirm what you use it for before deciding whether it should feed the hub.",
    method: "Needs a walkthrough",
    steps: ["Confirm what you use Hive for.", "Decide whether it belongs in the hub's flow."],
    sends: ["Nothing"],
    never: ["Nothing is shared with Hive"],
    status: "setup",
  },
  {
    id: "website",
    name: "Website request form",
    group: "Lead sources",
    what: "The call-back form on the Book and Contact pages.",
    today: "Requests appear in the Lead inbox on this device. To reach both of you on any device, the form needs a database or a delivery webhook.",
    method: "Built in",
    steps: ["A visitor fills in the form on the website.", "The request appears in the Lead inbox with the source set to Website."],
    sends: ["With a delivery webhook set: the visitor's request, to the address you chose"],
    never: ["Card or payment details: the form never asks for them"],
    next: "Set LEAD_WEBHOOK_URL so each request is also delivered by email or text.",
    status: "manual",
    statusLabel: "This device only",
    action: { label: "Open lead inbox", href: "/hub/leads" },
  },
  {
    id: "google",
    name: "Google Business Profile",
    group: "Lead sources",
    what: "Your reviews, calls and messages from Google Search and Maps.",
    today: "Not connected. Paste a Google message into the Smart inbox and it becomes a lead with the right source.",
    method: "Paste for now",
    steps: [
      "Copy the message or enquiry from Google.",
      "Paste it into the Smart inbox on this screen.",
      "Check the details and add it to the Lead inbox.",
    ],
    sends: ["Nothing"],
    never: ["The hub cannot post, reply or change anything on your Google profile"],
    next: "A read-only Google sign-in would bring in new reviews and let review requests link straight to your review form.",
    status: "setup",
  },
  {
    id: "angi",
    name: "Angi",
    group: "Lead sources",
    what: "Leads from Angi (formerly Angie's List).",
    today: "Paste an Angi lead email into the Smart inbox. The hub pulls out the name, phone and request, and tags the source as Angi so you can see what Angi earns you.",
    method: "Paste or drop",
    steps: ["Copy the lead email or message from Angi.", "Paste it into the Smart inbox.", "Tap Add to Lead inbox."],
    sends: ["With the hub AI on: the pasted text, to be read"],
    never: ["Angi never gets access to the hub"],
    status: "manual",
  },
  {
    id: "plaud",
    name: "Plaud",
    group: "AI assistants",
    what: "Records calls and walkthroughs and turns them into transcripts and summaries.",
    today: "Paste a walkthrough transcript under Documents → Spectora, or have Plaud send it. It waits for a yes before any notes are added. A call summary can still go in the Smart inbox for a new booking.",
    method: "Paste, or a secure link",
    steps: [
      "Open Documents → Spectora and pick the inspection.",
      "Paste the transcript or upload the text file, then pull the notes.",
      "Read them, then copy the result into Spectora.",
    ],
    sends: ["The transcript text you paste or that Plaud posts"],
    never: ["Plaud never gets access to the hub beyond the note it sends", "Recordings stay in Plaud; only the text comes across"],
    next: "Point Plaud's export at the intake link in the README once PLAUD_INTAKE_TOKEN is set.",
    status: "manual",
    action: { label: "Open the notes", href: "/hub/documents?tab=spectora" },
  },
  {
    id: "ai",
    name: "Hub AI (OpenRouter)",
    group: "AI assistants",
    what: "Reads notes, sorts the Smart inbox and drafts messages inside the hub.",
    today: "Add an OpenRouter API key and the hub's AI switches on. Without one it falls back to a basic reader and message templates.",
    method: "Key kept on the server",
    steps: [
      "Create a key at openrouter.ai.",
      "Add it to the site's settings as OPENROUTER_API_KEY.",
      "Redeploy. This card turns green when the hub can use it.",
    ],
    sends: ["Only the text you ask it to read or write from, one request at a time"],
    never: ["The key never reaches this browser", "The AI cannot open the hub or look through your records"],
    status: "setup",
  },
  {
    id: "grok",
    name: "Grok",
    group: "AI assistants",
    what: "Cheryl's assistant for questions, drafting and research.",
    today: "Copy the weekly brief and paste it into Grok to ask about the week, the pipeline or what to follow up on.",
    method: "Copy and paste",
    steps: ["Tap Copy brief under Hand-offs.", "Open Grok and paste it in.", "Ask your question, or use the Monday review prompt from the Academy."],
    sends: ["The weekly brief: first names, cities, services and fees"],
    never: ["Phone numbers, emails, surnames or street addresses"],
    next: "A scheduled brief sent to Grok each Monday needs an xAI API key.",
    status: "manual",
  },
  {
    id: "claude",
    name: "Claude",
    group: "AI assistants",
    what: "General-purpose assistant.",
    today: "Paste the weekly brief or a prompt from the Academy's prompt library into the Claude app.",
    method: "Copy and paste",
    steps: ["Copy the brief or a prompt.", "Paste it into Claude."],
    sends: ["Whatever you paste: the brief leaves out contact details by design"],
    never: ["Claude has no access to the hub itself"],
    status: "manual",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    group: "AI assistants",
    what: "General-purpose assistant.",
    today: "Works the same way as Claude and Grok: paste the brief or a library prompt.",
    method: "Copy and paste",
    steps: ["Copy the brief or a prompt.", "Paste it into ChatGPT."],
    sends: ["Whatever you paste: the brief leaves out contact details by design"],
    never: ["ChatGPT has no access to the hub itself"],
    status: "manual",
  },
  {
    id: "gmail",
    name: "Gmail",
    group: "Email and calendar",
    what: "513homeinspections@gmail.com",
    today: "Drafts open in your own Mail app with the text filled in, and you press send. The hub does not read or send email.",
    statusLabel: "Opens your app",
    method: "Opens your mail app",
    steps: ["Write a draft in a lead or job.", "Tap Open in Mail.", "Review it and send it from your own account."],
    sends: ["The draft text, handed to your mail app on this device"],
    never: ["The hub cannot read your inbox", "The hub cannot send email on its own"],
    next: "A read-only Gmail connection would let new enquiries land in the Lead inbox automatically.",
    status: "manual",
  },
  {
    id: "calendar",
    name: "Phone and Google Calendar",
    group: "Email and calendar",
    what: "Andy's day on his phone.",
    today: "Export upcoming inspections as a calendar file and open it on any phone or computer to add them to your calendar.",
    statusLabel: "File export",
    method: "Calendar file",
    steps: ["Tap Export calendar file under Hand-offs.", "Open the file on your phone or computer.", "Choose which calendar to add the inspections to."],
    sends: ["Upcoming inspections: time, address, services, client and access notes"],
    never: ["The hub cannot see or change your other calendar events"],
    next: "A live feed that updates on its own needs the hub to have a database first.",
    status: "manual",
  },
];

export type Flow = { id: string; from: string; to: string; title: string; detail: string; status: ConnectionStatus; href?: string };

export const flows: Flow[] = [
  { id: "inbox", from: "Anything pasted", to: "Right place", title: "Smart inbox", detail: "Paste a note, a lead email or a contact list and the hub files it for you.", status: "live" },
  { id: "plaud-intake", from: "Plaud note", to: "Inspection order", title: "Call note to order form", detail: "Client, agents, property, services and access notes are filled in for review.", status: "manual", href: "/hub/inspections/new" },
  { id: "order-spectora", from: "Inspection order", to: "Spectora", title: "Order to Spectora", detail: "Each saved inspection has a formatted order ready to paste into Spectora.", status: "manual", href: "/hub/inspections" },
  { id: "agreement", from: "Inspection", to: "Signed agreement", title: "Agreements, filled in and signed", detail: "The agreement fills itself in from the inspection. The client signs through one link or on Andy's phone.", status: "live", href: "/hub/documents" },
  { id: "calendar", from: "Schedule", to: "Phone calendar", title: "Jobs on Andy's phone", detail: "Export upcoming inspections as a calendar file.", status: "manual" },
  { id: "lead-reply", from: "New lead", to: "Reply draft", title: "First reply in one tap", detail: "Open a lead and get a reply you can edit and send from your own phone.", status: "live", href: "/hub/leads" },
  { id: "review", from: "Report delivered", to: "Review request", title: "Ask for the review", detail: "Jobs with a delivered report and no review request are queued with a draft.", status: "live", href: "/hub/inspections?filter=review" },
  { id: "agent", from: "Agent referral", to: "Thank-you or check-in", title: "Keep agents warm", detail: "Thank agents after a referral and check in with the ones who have gone quiet.", status: "live", href: "/hub/contacts?tab=agent" },
  { id: "brief", from: "Hub data", to: "Grok, Claude, ChatGPT", title: "Weekly brief for your AI", detail: "Copies the week's schedule, open leads and numbers with contact details left out.", status: "manual" },
  { id: "missed-call", from: "Missed call", to: "Text back", title: "Missed-call text back", detail: "Reply to missed calls with the booking link automatically. Needs your phone provider connected.", status: "setup" },
  { id: "lead-alert", from: "Website form", to: "Cheryl's phone", title: "Instant lead alert", detail: "Text Cheryl the moment a request comes in. Needs a delivery webhook.", status: "setup" },
];

export const statusCopy: Record<ConnectionStatus, { label: string; className: string }> = {
  live: { label: "Working now", className: "bg-tint-mint text-[#11603f]" },
  manual: { label: "Paste or file", className: "bg-tint-blue text-navy" },
  setup: { label: "Needs setup", className: "bg-tint-sand text-muted" },
};
