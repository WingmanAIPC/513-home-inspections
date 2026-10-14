// The guided tours. Each hub tab has one; it starts by itself the first time
// that person opens the tab, and can be replayed from the question mark in the
// top bar. Steps point at elements carrying a matching `data-tour` attribute.

/** A small looping illustration shown above the words (see src/components/hub/tour.tsx). */
export type TourDemo = "drag-lead" | "drag-job" | "sign" | "sort";

export type TourStep = {
  title: string;
  body: string;
  /**
   * `data-tour` name of the element to point at. Left out, or when nothing with
   * that name is on screen, the card sits in the middle of the screen.
   */
  target?: string;
  demo?: TourDemo;
  /** Shown instead when `target` is not on screen, such as the board on a phone. */
  fallback?: Omit<TourStep, "fallback" | "optional">;
  /** Drop the step entirely when its target is not on screen. */
  optional?: boolean;
};

export type Tour = {
  id: string;
  /** The tab it belongs to. The tour only runs on exactly this address. */
  href: string;
  label: string;
  steps: TourStep[];
};

export const tours: Tour[] = [
  {
    id: "overview",
    href: "/hub",
    label: "Overview",
    steps: [
      {
        title: "Welcome to your hub",
        body: "Leads, inspections, agreements and contacts all live here. This quick tour shows what each tab is for. It takes about two minutes and you can stop at any point.",
      },
      {
        target: "overview-stats",
        title: "The numbers that matter today",
        body: "Leads waiting on a reply, this week's inspections, what is booked this month, and how many leads turn into jobs. Tap any tile to open the list behind it.",
      },
      {
        target: "overview-today",
        title: "Today's inspections",
        body: "Each job shows the time, the address and what is still open. Tap one for its checklist, agreement and Spectora handoff.",
      },
      {
        target: "overview-attention",
        title: "What needs you",
        body: "The hub watches for things that slip: a lead nobody has answered, an agreement not signed, a report that is due. Work from the top.",
      },
      {
        target: "new-inspection",
        title: "Book a job from anywhere",
        body: "New inspection is always one tap away. Paste a call note and the hub fills in the order form for you.",
      },
      {
        target: "nav",
        title: "Everything else is in the tabs",
        body: "Each tab gives a short tour like this one the first time you open it. The question mark at the top plays it again.",
      },
    ],
  },
  {
    id: "leads",
    href: "/hub/leads",
    label: "Leads",
    steps: [
      {
        target: "lead-card",
        title: "Every enquiry lands here",
        body: "Requests from the website form arrive on their own, newest first. Tap a lead to call, email, get a reply drafted, and keep notes.",
      },
      {
        target: "leads-board",
        demo: "drag-lead",
        title: "Drag a lead to move it",
        body: "Each column is a stage. Click and hold a lead, drag it to another column and let go. Dropping it on Lost files it away.",
        fallback: {
          target: "leads-filter",
          title: "See leads by stage",
          body: "Open shows everyone still in play. Tap a stage to see only those leads. To move one, open it and pick its new stage.",
        },
      },
      {
        target: "leads-add",
        title: "Add calls and referrals yourself",
        body: "Took a call in the truck? Add it here in a few seconds so it does not get lost.",
      },
      {
        target: "leads-booked",
        title: "When they say yes",
        body: "Open the lead and tap Book inspection. Their details carry over to the order form, and the lead moves to Booked by itself.",
      },
    ],
  },
  {
    id: "inspections",
    href: "/hub/inspections",
    label: "Inspections",
    steps: [
      {
        target: "jobs-views",
        title: "Jobs, sorted by what comes next",
        body: "Upcoming is what is on the calendar. Report due and Ask for review are your to-do lists after the visit.",
      },
      {
        target: "jobs-row",
        title: "Open a job for everything about it",
        body: "The five-step checklist, the agreement, both agents, and the order ready to copy into Spectora.",
        optional: true,
      },
      {
        target: "jobs-search",
        title: "Find any job",
        body: "Search by client name or address, across every job you have entered.",
      },
      {
        target: "new-inspection",
        title: "Book a new one",
        body: "Type it in or paste a call note. One entry feeds the schedule, the client list, the agreement and the Spectora handoff.",
      },
    ],
  },
  {
    id: "schedule",
    href: "/hub/schedule",
    label: "Schedule",
    steps: [
      {
        target: "schedule-week",
        title: "Move through the weeks",
        body: "Step back or forward, or jump to this week. The line under the title totals the week's jobs and fees.",
      },
      {
        target: "schedule-grid",
        demo: "drag-job",
        title: "Drag a job to another day",
        body: "Click and hold a job, drop it on the new day, and a small menu opens so you can set the time before it saves.",
        fallback: {
          target: "schedule-days",
          title: "Pick a day",
          body: "The dots show how many jobs a day has. Tap a day to see them listed underneath.",
        },
      },
      {
        target: "schedule-job",
        title: "Tap a job to adjust it",
        body: "Change the date, the start time, how long it runs, or the access notes. The hub warns you if two jobs overlap.",
        optional: true,
      },
      {
        target: "schedule-legend",
        title: "Colours show where each job stands",
        body: "Peach is waiting on the agreement, blue is confirmed, pink means the report is due, and sand means the report is sent.",
      },
    ],
  },
  {
    id: "documents",
    href: "/hub/documents",
    label: "Documents",
    steps: [
      {
        target: "docs-setup",
        optional: true,
        title: "Two things to do once",
        body: "Approve your agreement wording and add Andy's signature. After that, every agreement is ready in seconds.",
      },
      {
        target: "docs-new",
        optional: true,
        title: "Make an agreement",
        body: "Pick an inspection. The hub fills in the client, address, date and fee, and ticks the add-ons that match the services booked.",
      },
      {
        target: "docs-list",
        optional: true,
        demo: "sign",
        title: "Send it, or sign on the spot",
        body: "Open an agreement to text or email one private link, or hand over your phone and have the client sign with a finger. The job's checklist ticks itself.",
      },
      {
        target: "docs-stats",
        optional: true,
        title: "See what is still out",
        body: "How many are waiting for a signature, signed this month, and created but not sent yet.",
      },
      {
        target: "docs-tabs",
        title: "Wording, and notes for Spectora",
        body: "Templates holds your agreement wording. Spectora is where a walkthrough becomes notes you copy into the report. A voice note waits there until you say yes.",
      },
      {
        target: "docs-spectora",
        optional: true,
        title: "Three steps into Spectora",
        body: "Pick the inspection, review what was seen, then copy it into Spectora. Anything a voice note or the assistant sends waits until you say yes.",
      },
    ],
  },
  {
    id: "contacts",
    href: "/hub/contacts",
    label: "Contacts",
    steps: [
      {
        target: "contacts-tabs",
        title: "Three kinds of people",
        body: "Clients you have inspected for, agents who send you work, and trade partners you recommend. The Agents tab shows who is referring and who has gone quiet.",
      },
      {
        target: "contact-card",
        title: "Open anyone for their history",
        body: "Past jobs, notes, and a quick call or email. For agents you also get a ready-made thank you or check-in message.",
        optional: true,
      },
      {
        target: "contacts-add",
        title: "Add someone new",
        body: "Clients and agents are also added for you when you book an inspection, so this is mostly for trade partners and new agent introductions.",
      },
    ],
  },
  {
    id: "connections",
    href: "/hub/connections",
    label: "Connections",
    steps: [
      {
        target: "conn-map",
        title: "How your tools connect",
        body: "The left side comes into the hub, the right side goes out. Green works on its own, navy takes a quick paste or file, and grey is not set up yet.",
      },
      {
        target: "conn-inbox",
        demo: "sort",
        title: "Paste anything into the Smart inbox",
        body: "A Plaud call summary, an Angi lead, an agent's details, a contact list. The hub works out what it is and puts it in the right place.",
      },
      {
        target: "conn-handoffs",
        title: "Send things out with one tap",
        body: "Put the week on your phone calendar, export your agent list, or copy a weekly brief for Grok. Each one is a file or a copy that you control.",
      },
      {
        target: "conn-tools",
        title: "Tap a tool for the steps",
        body: "Every card explains how that tool connects, what it shares, and what it can never do.",
      },
      {
        target: "conn-security",
        title: "Nothing leaves without you",
        body: "This panel shows how the hub is protected and lists every copy, export and AI request, so you can always see what went out.",
      },
    ],
  },
  {
    id: "academy",
    href: "/hub/academy",
    label: "AI Academy",
    steps: [
      {
        target: "academy-progress",
        title: "Learn it a few minutes at a time",
        body: "Short lessons on the hub and the AI tools you already own. The red button always takes you to the next one.",
      },
      {
        target: "academy-path",
        title: "Five tracks, in any order",
        body: "Every lesson has a picture, a quick check and something to try the same day. Finish a track to earn its badge.",
      },
      {
        target: "academy-views",
        title: "Prompts ready to copy",
        body: "The Prompt library keeps every prompt from the lessons, ready to paste into Claude, ChatGPT or Grok.",
      },
      {
        title: "That is the tour",
        body: "Come back here whenever you have ten minutes. To see any tour again, tap the question mark at the top of that tab.",
      },
    ],
  },
  {
    id: "settings",
    href: "/hub/settings",
    label: "Settings",
    steps: [
      {
        target: "settings-prices",
        title: "Set your real prices",
        body: "These amounts are placeholders. Your fees fill in every order and agreement, and they save as you type.",
      },
      {
        target: "settings-brand",
        title: "Your brand kit",
        body: "The logo, colours and typeface in one place, for anything you have printed or made later.",
      },
      {
        target: "settings-data",
        title: "Example records",
        body: "Practise with made-up leads and jobs, then clear them out when you are ready for real clients.",
      },
      {
        target: "settings-tours",
        title: "See any tour again",
        body: "Start the full walkthrough from here, or tap the question mark at the top of a tab to replay just that one.",
      },
    ],
  },
];

/** The walkthrough order: every tab in turn, finishing on the AI Academy. Settings has a tour but is not a stop. */
export const TOUR_ROUTE = ["overview", "leads", "inspections", "schedule", "documents", "contacts", "connections", "academy"];

export const tourById = (id: string) => tours.find((tour) => tour.id === id);
export const tourForPath = (pathname: string) => tours.find((tour) => tour.href === pathname);

/**
 * The stop after this one. When `seen` is given, tabs whose tour has already
 * been shown are passed over, so a first-time visitor is only led to new ones.
 */
export function nextTour(id: string, seen?: string[]): Tour | undefined {
  const at = TOUR_ROUTE.indexOf(id);
  if (at === -1) return undefined;
  const nextId = TOUR_ROUTE.slice(at + 1).find((candidate) => !seen || !seen.includes(candidate));
  return nextId ? tourById(nextId) : undefined;
}
