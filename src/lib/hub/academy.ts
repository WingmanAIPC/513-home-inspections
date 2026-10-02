// The AI Academy: a short, practical training programme for Andy and Cheryl.
// Lessons are plain data so they are easy to edit, reorder or extend.

export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  tool: string;
  goal: string;
  steps: string[];
  /** A prompt the learner can copy into Claude, ChatGPT or Grok. */
  prompt?: { label: string; text: string };
  tip?: string;
  link?: { label: string; href: string };
};

export type Track = { id: string; title: string; blurb: string; tint: string; lessons: Lesson[] };

export const tracks: Track[] = [
  {
    id: "hub",
    title: "Start here: the hub",
    blurb: "Learn the screens and the daily routine. About 25 minutes in total.",
    tint: "bg-tint-blue",
    lessons: [
      {
        id: "hub-tour",
        title: "The ten-minute tour",
        minutes: 10,
        tool: "513 Hub",
        goal: "Know what each screen is for, so you never wonder where something lives.",
        steps: [
          "Overview is the morning page: today's inspections, anything waiting on you, and how the month is going.",
          "Leads holds every enquiry until it is booked or lost. New ones show a red count in the menu.",
          "Inspections is the job list. Each job has a five-step checklist from signed agreement to review request.",
          "Schedule shows the week at a glance. On a phone, tap a day to see its jobs.",
          "Contacts keeps clients, agents and trade partners, each with their history.",
          "Connections shows how your other tools fit in and what is truly connected.",
        ],
        tip: "Open the hub on your phone and add it to your home screen. It is built to work with one thumb.",
        link: { label: "Open Overview", href: "/hub" },
      },
      {
        id: "lead-to-booked",
        title: "From enquiry to booked",
        minutes: 6,
        tool: "513 Hub",
        goal: "Move a lead from first contact to the calendar without retyping anything.",
        steps: [
          "Open Leads and tap a new lead to read what they asked for.",
          "Tap Write it for me to get a reply. Edit it so it sounds like you, then open it in Messages or Mail.",
          "Mark the lead Contacted. If you give a price, mark it Quoted and note the amount.",
          "When they say yes, tap Book inspection. The order form opens with their details already filled in.",
          "Save the order. The lead moves to Booked on its own.",
        ],
        tip: "Speed wins. The first inspector to reply often gets the job, so aim to answer new leads within the hour.",
        link: { label: "Open Leads", href: "/hub/leads" },
      },
      {
        id: "intake-spectora",
        title: "Enter an order once",
        minutes: 6,
        tool: "513 Hub + Spectora",
        goal: "Capture everything about a job in one place, then hand it to Spectora.",
        steps: [
          "Tap New inspection.",
          "If you have a call note, paste it in the dark box and tap Fill the form. Otherwise type the details.",
          "Check every field the AI filled. It is good, and it is not perfect.",
          "Pick the services. The fee adds up from your price list and you can change it.",
          "Save, tap Copy order, and paste it into a new inspection in Spectora.",
        ],
        link: { label: "Start an order", href: "/hub/inspections/new" },
      },
      {
        id: "daily-rhythm",
        title: "Five minutes, morning and evening",
        minutes: 4,
        tool: "513 Hub",
        goal: "A routine that keeps anything from slipping.",
        steps: [
          "Morning: open Overview and clear the Needs attention list from the top down.",
          "Before each inspection: open the job and read the access line and the notes for Andy.",
          "After each inspection: tick Inspection done, then Report delivered once it is sent.",
          "Evening: open Inspections, tap Ask for review, and send the requests that are waiting.",
        ],
        link: { label: "Open Inspections", href: "/hub/inspections" },
      },
    ],
  },
  {
    id: "plaud",
    title: "Plaud in the field",
    blurb: "Let the recorder take the notes so you can pay attention to the person.",
    tint: "bg-tint-peach",
    lessons: [
      {
        id: "plaud-calls",
        title: "Record the booking call",
        minutes: 5,
        tool: "Plaud",
        goal: "Stop writing while you talk. Get a transcript you can turn into an order.",
        steps: [
          "At the start of the call, say you are recording so you can get their details right.",
          "Ask your usual questions: address, closing date, services, access, and what worries them.",
          "After the call, open the note in the Plaud app and copy the summary or the transcript.",
          "Paste it into New inspection and tap Fill the form.",
        ],
        tip: "Ohio generally allows a call to be recorded when one person on it consents. Telling callers anyway is good manners and builds trust. Ask your attorney if you want certainty; this is not legal advice.",
        link: { label: "Paste a note", href: "/hub/inspections/new" },
      },
      {
        id: "plaud-template",
        title: "Make Plaud summaries match the order form",
        minutes: 6,
        tool: "Plaud",
        goal: "Have every Plaud summary come out in the same order as the hub's form.",
        steps: [
          "In the Plaud app, create a custom summary template.",
          "Paste the template below as its instructions and name it Inspection order.",
          "Choose that template whenever you summarize a booking call.",
        ],
        prompt: {
          label: "Plaud summary template",
          text: "Summarize this call as an inspection order using exactly these headings, one per line. Write \"not stated\" when the call did not cover something. Do not guess.\n\nClient name:\nClient phone:\nClient email:\nAgent name and brokerage:\nProperty address, city, ZIP:\nProperty type, year built, square feet, foundation:\nOccupied or vacant; utilities on or off:\nAccess (lockbox, code, who will meet the inspector):\nServices requested:\nPreferred date and time:\nClosing date:\nClient concerns:\nAnything else the inspector should know:",
        },
      },
      {
        id: "plaud-walkthrough",
        title: "Turn the walkthrough into a follow-up",
        minutes: 6,
        tool: "Plaud + Claude",
        goal: "Send clients a short recap of what Andy told them on site.",
        steps: [
          "Record the walkthrough conversation with the client's okay.",
          "Copy the transcript and paste it under the prompt below in Claude or ChatGPT.",
          "Compare the draft with the actual report. The report is the record; the recap must agree with it.",
          "Send it from your own email once Andy has read it.",
        ],
        prompt: {
          label: "Walkthrough recap prompt",
          text: "You are helping a home inspector write a short follow-up email to a client after the on-site walkthrough. The transcript of the walkthrough is below.\n\nWrite a friendly recap of no more than 150 words that lists the three or four items the inspector said mattered most, in his words, and reminds the client that the full report has the details and photos.\n\nOnly include findings the inspector actually stated in the transcript. Do not add repair costs, code references or advice he did not give. If something is unclear, leave it out.\n\nTranscript:\n",
        },
        tip: "The report is the official document. Treat any AI recap as a courtesy note, and never let it say something the report does not.",
      },
    ],
  },
  {
    id: "prompting",
    title: "Prompting for inspection work",
    blurb: "Get useful answers from Claude, ChatGPT or Grok on the first try.",
    tint: "bg-tint-pink",
    lessons: [
      {
        id: "prompt-recipe",
        title: "The four-part prompt",
        minutes: 6,
        tool: "Any assistant",
        goal: "A recipe that works for almost anything you ask an AI to write.",
        steps: [
          "Who and why: say who you are, who the message is for, and what it is for.",
          "The material: paste the facts it should work from.",
          "The job: say exactly what you want back and how long it should be.",
          "The limits: say what it must not do, such as inventing details or quoting prices.",
        ],
        prompt: {
          label: "Example prompt",
          text: "I run scheduling for a family-owned home inspection company in Fairfield, Ohio. I need to reply to a home buyer who asked whether they need a sewer scope.\n\nFacts: the house was built in 1958, there are large trees in the front yard, and a sewer scope adds about 30 to 45 minutes to the inspection.\n\nWrite a reply of under 80 words that explains why a sewer scope makes sense for this house and offers to add it to their inspection.\n\nDo not quote a price and do not predict what the camera will find.",
        },
      },
      {
        id: "plain-language",
        title: "Explain a finding in plain language",
        minutes: 5,
        tool: "Any assistant",
        goal: "Help a worried buyer understand a finding without making it bigger or smaller than it is.",
        steps: [
          "Copy the finding from the report exactly as Andy wrote it.",
          "Paste it under the prompt below.",
          "Read the result with Andy before sending. He decides how serious it is, not the AI.",
        ],
        prompt: {
          label: "Plain-language prompt",
          text: "Below is one finding from a home inspection report, written by the inspector. A first-time buyer has asked what it means.\n\nExplain it in plain language in under 100 words: what the issue is, why it matters, and what kind of professional usually handles it.\n\nKeep the same level of seriousness the inspector used. Do not add new findings, do not estimate repair costs, and do not cite building codes.\n\nFinding:\n",
        },
      },
      {
        id: "agent-summary",
        title: "Summarize a report for a busy agent",
        minutes: 5,
        tool: "Any assistant",
        goal: "Give agents the short version they want, which makes you the inspector they call again.",
        steps: [
          "Copy the summary section of the finished report.",
          "Paste it under the prompt below.",
          "Check every line against the report before sending it to the agent.",
        ],
        prompt: {
          label: "Agent summary prompt",
          text: "Below is the summary section of a home inspection report. Write a five-line overview for the buyer's real estate agent.\n\nGroup the items as: safety concerns, major systems, and maintenance. Use the inspector's wording where you can. End with one line saying the full report has photos and details.\n\nInclude only items that appear in the text below. Do not rank the house as good or bad and do not suggest what to negotiate.\n\nReport summary:\n",
        },
      },
      {
        id: "check-the-ai",
        title: "Trust, and verify",
        minutes: 5,
        tool: "Any assistant",
        goal: "Know where AI goes wrong so it never embarrasses the business.",
        steps: [
          "AI writes confidently even when it is wrong. Read every word before it goes to a client.",
          "It must never add a finding, a price or a code reference that Andy did not provide.",
          "Your license is on the report. The AI can tidy the wording; the judgment stays Andy's.",
          "Leave out details the task does not need. A reply about scheduling does not need the client's surname or address.",
          "If a draft feels off, say what is wrong and ask again. Asking twice is normal.",
        ],
        tip: "A good test: would you be comfortable if the client saw exactly what you pasted into the AI? If not, trim it.",
      },
    ],
  },
  {
    id: "agents",
    title: "Grok and AI agents",
    blurb: "What an assistant can see, how to brief it, and how to connect things safely.",
    tint: "bg-tint-mint",
    lessons: [
      {
        id: "what-agents-see",
        title: "What an assistant can and cannot see",
        minutes: 4,
        tool: "Grok, Claude, ChatGPT",
        goal: "Understand why an assistant sometimes seems clueless about your business.",
        steps: [
          "An assistant only knows what is in the conversation, plus whatever accounts you have connected to it.",
          "It does not know your schedule, your prices or your clients unless you paste them or connect them.",
          "That is why the hub has a weekly brief: it gives the assistant your week in one paste.",
          "The more specific the material you give it, the more specific and useful the answer.",
        ],
        link: { label: "See the weekly brief", href: "/hub/connections" },
      },
      {
        id: "monday-review",
        title: "The Monday business review",
        minutes: 8,
        tool: "Grok",
        goal: "Start each week with a second opinion on where to spend your time.",
        steps: [
          "Open Connections and tap Copy brief.",
          "Open Grok, paste the prompt below, then paste the brief underneath it.",
          "Pick the two suggestions that make sense and act on them. Ignore the rest.",
        ],
        prompt: {
          label: "Monday review prompt",
          text: "You are a practical business advisor for a two-person home inspection company in Southwest Ohio. Below is this week's brief from our business hub.\n\nTell me, in plain language:\n1. Which open leads I should follow up with first, and why.\n2. Any days this week that look too empty or too full.\n3. Which lead sources are bringing the most paid work, and one idea to get more from the best one.\n4. Anything in the list that looks like it could go wrong, such as unsigned agreements.\n\nKeep it under 200 words. Base everything on the brief; if the brief does not say, tell me you cannot tell.\n\nBrief:\n",
        },
        link: { label: "Copy the brief", href: "/hub/connections" },
      },
      {
        id: "connect-safely",
        title: "Connecting email to an assistant, safely",
        minutes: 7,
        tool: "Grok, Claude, ChatGPT",
        goal: "Get the benefit of an assistant that can read your inbox without handing over the keys.",
        steps: [
          "Turn on two-step verification for the Gmail account first.",
          "Start with read-only access. Let the assistant find and summarize, and keep sending in your hands.",
          "Ask it for drafts, then send them yourself until you trust its judgment.",
          "Never paste passwords, card numbers or bank details into any assistant.",
          "Check the list of connected apps in your Google account every few months and remove what you no longer use.",
        ],
        tip: "If you would not hand a new employee the ability to send email as you on day one, do not hand it to an AI on day one either.",
      },
    ],
  },
  {
    id: "growth",
    title: "Habits that grow the business",
    blurb: "Small routines the hub makes easy, each tied to more calls or more referrals.",
    tint: "bg-tint-sand",
    lessons: [
      {
        id: "review-habit",
        title: "Never miss a review request",
        minutes: 4,
        tool: "513 Hub",
        goal: "Turn happy clients into the Google reviews that bring the next client.",
        steps: [
          "Open Inspections and tap Ask for review. These are delivered reports with no request sent.",
          "Open a job, tap Write it for me, and add your Google review link at the end.",
          "Send it within a day or two of the report, while the experience is fresh.",
          "Tick Review requested so the job leaves the list.",
        ],
        link: { label: "Open the review queue", href: "/hub/inspections?filter=review" },
      },
      {
        id: "agent-loop",
        title: "Keep your agents warm",
        minutes: 5,
        tool: "513 Hub",
        goal: "Agents send the most work. Make sure the best ones hear from you.",
        steps: [
          "Open Contacts and tap Agents. They are sorted by how many jobs they have referred.",
          "After each referred job, open it and send the thank-you draft.",
          "Add a note to each agent about how they like to work: text or call, which add-ons they expect.",
          "Once a quarter, look for agents who have gone quiet and check in.",
        ],
        link: { label: "Open Agents", href: "/hub/contacts?tab=agent" },
      },
      {
        id: "source-roi",
        title: "Know which lead sources pay",
        minutes: 5,
        tool: "513 Hub",
        goal: "Spend your marketing money where the paid inspections come from.",
        steps: [
          "Every time you add a lead, set the source honestly: website, phone, agent, Google, Angi or repeat client.",
          "On Overview, read Where jobs come from. It counts paid inspections, not just enquiries.",
          "Compare what a source costs you each month with the inspections it produced.",
          "Put more into the top one or two sources, and question any paid source near the bottom.",
        ],
        link: { label: "Open Overview", href: "/hub" },
      },
    ],
  },
];

export const allLessons = tracks.flatMap((track) => track.lessons.map((lesson) => ({ ...lesson, track })));
export const findLesson = (id: string) => allLessons.find((lesson) => lesson.id === id);
