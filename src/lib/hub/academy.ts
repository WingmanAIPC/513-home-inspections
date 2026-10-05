// The AI Academy: a short, practical training programme for Andy and Cheryl.
// Lessons are plain data so they are easy to edit, reorder or extend. Each one
// carries a visual (see src/components/hub/academy-visuals.tsx), a one-question
// check, and sometimes a prompt to copy or a practice box that runs in the hub.

export type VisualId =
  | "hub-tour"
  | "lead-flow"
  | "intake"
  | "rhythm"
  | "flow"
  | "template"
  | "prompt-anatomy"
  | "before-after"
  | "verify"
  | "visibility"
  | "ladder"
  | "sources";

export type FlowIcon = "phone" | "mic" | "note" | "form" | "send" | "copy" | "bot" | "check" | "star" | "users" | "chat" | "report" | "eye" | "calendar";

export type Visual =
  | { id: Exclude<VisualId, "flow" | "before-after"> }
  | { id: "flow"; nodes: { icon: FlowIcon; label: string }[] }
  | { id: "before-after"; before: { label: string; text: string }; after: { label: string; text: string } };

export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  tool: string;
  goal: string;
  steps: string[];
  visual: Visual;
  /** One multiple-choice question that checks the main idea. */
  quiz: { q: string; options: string[]; answer: number; why: string };
  /** A prompt the learner can copy into Claude, ChatGPT or Grok. */
  prompt?: { label: string; text: string };
  /** Lets the learner run the prompt inside the hub. `brief` fills the box with this week's hub brief. */
  practice?: { intro: string; inputLabel: string; sample: string | "brief" };
  tip?: string;
  link?: { label: string; href: string };
};

export type TrackIcon = "compass" | "mic" | "pen" | "bot" | "sprout";

export type Track = { id: string; title: string; blurb: string; tint: string; icon: TrackIcon; badge: string; lessons: Lesson[] };

export const tracks: Track[] = [
  {
    id: "hub",
    title: "Start here: the hub",
    blurb: "Learn the screens and the daily routine. About 30 minutes in total.",
    tint: "bg-tint-blue",
    icon: "compass",
    badge: "Hub Pro",
    lessons: [
      {
        id: "hub-tour",
        title: "The ten-minute tour",
        minutes: 10,
        tool: "513 Hub",
        goal: "Know what each screen is for, so you never wonder where something lives.",
        visual: { id: "hub-tour" },
        steps: [
          "Overview is the morning page: today's inspections, anything waiting on you, and how the month is going.",
          "Leads holds every enquiry until it is booked or lost. New ones show a red count in the menu. On a laptop, drag a lead from one column to the next.",
          "Inspections is the job list. Each job has a five-step checklist from signed agreement to review request.",
          "Schedule shows the week at a glance. Tap a job to change its day or time; on a laptop you can also drag it to another day.",
          "Contacts keeps clients, agents and trade partners, each with their history.",
          "Connections shows how your other tools fit in and what is truly connected.",
        ],
        quiz: {
          q: "A buyer just called asking for a price. Where does that go?",
          options: ["Inspections", "Leads", "Contacts"],
          answer: 1,
          why: "Anyone who has asked but not booked is a lead. They move to Inspections when you book them.",
        },
        tip: "Every tab walks you through itself the first time you open it. Tap the question mark at the top of a tab to see its tour again.",
        link: { label: "Open Overview", href: "/hub" },
      },
      {
        id: "lead-to-booked",
        title: "From enquiry to booked",
        minutes: 6,
        tool: "513 Hub",
        goal: "Move a lead from first contact to the calendar without retyping anything.",
        visual: { id: "lead-flow" },
        steps: [
          "Open Leads and tap a new lead to read what they asked for.",
          "Tap Write it for me to get a reply. Edit it so it sounds like you, then open it in Messages or Mail.",
          "Mark the lead Contacted, or drag it to that column on a laptop. If you give a price, move it to Quoted and note the amount.",
          "When they say yes, tap Book inspection. The order form opens with their details already filled in.",
          "Save the order. The lead moves to Booked on its own.",
        ],
        quiz: {
          q: "The AI wrote a reply to a new lead. What happens next?",
          options: ["The hub sends it automatically", "You read it, edit it and send it yourself", "It waits until tomorrow"],
          answer: 1,
          why: "Nothing leaves the hub on its own. The draft opens in your own Messages or Mail app and you press send.",
        },
        tip: "Speed wins. The first inspector to reply often gets the job, so aim to answer new leads within the hour.",
        link: { label: "Open Leads", href: "/hub/leads" },
      },
      {
        id: "intake-spectora",
        title: "Enter an order once",
        minutes: 6,
        tool: "513 Hub + Spectora",
        goal: "Capture everything about a job in one place, then hand it to Spectora.",
        visual: { id: "intake" },
        steps: [
          "Tap New inspection.",
          "If you have a call note, paste it in the dark box and tap Fill the form. Otherwise type the details.",
          "Check every field the AI filled. It is good, and it is not perfect.",
          "Pick the services. The fee adds up from your price list and you can change it.",
          "Save, tap Copy order, and paste it into a new inspection in Spectora.",
        ],
        quiz: {
          q: "The AI filled in the order form from your call note. What do you do before saving?",
          options: ["Save straight away, it is always right", "Check each field against what the client said", "Delete it and type everything again"],
          answer: 1,
          why: "The reader is accurate most of the time, and a wrong address or date is expensive. A ten-second check catches it.",
        },
        link: { label: "Start an order", href: "/hub/inspections/new" },
      },
      {
        id: "agreements",
        title: "Get the agreement signed before the inspection",
        minutes: 6,
        tool: "513 Hub",
        goal: "Create the agreement in two taps and have the client sign it on their phone or on yours.",
        visual: {
          id: "flow",
          nodes: [
            { icon: "form", label: "Open the inspection" },
            { icon: "report", label: "Create the agreement" },
            { icon: "send", label: "Send the link" },
            { icon: "check", label: "Signed and filed" },
          ],
        },
        steps: [
          "Open the inspection and tap Create the agreement. The right documents are ticked for the services on the job.",
          "Check the preview: name, address, date, fee and who gets the report are filled in from the inspection.",
          "Tap Text or Email to send the client one private link, or tap Sign now on this device and hand them your phone.",
          "When they sign, the job's Agreement signed step ticks itself and the signed copy is saved under Documents.",
        ],
        quiz: {
          q: "A client is standing at the front door and has not signed yet. What is the quickest fix?",
          options: ["Start the inspection anyway", "Tap Sign now on this device and hand them your phone", "Email them and wait"],
          answer: 1,
          why: "Signing in person takes a minute, and Ohio requires the written contract before any inspection work begins.",
        },
        tip: "Templates only need approving once. After that, creating an agreement is two taps.",
        link: { label: "Open Documents", href: "/hub/documents" },
      },
      {
        id: "daily-rhythm",
        title: "Five minutes, morning and evening",
        minutes: 4,
        tool: "513 Hub",
        goal: "A routine that keeps anything from slipping.",
        visual: { id: "rhythm" },
        steps: [
          "Morning: open Overview and clear the Needs attention list from the top down.",
          "Before each inspection: open the job and read the access line and the notes for Andy.",
          "After each inspection: tick Inspection done, then Report delivered once it is sent.",
          "Evening: open Inspections, tap Ask for review, and send the requests that are waiting.",
        ],
        quiz: {
          q: "Which list tells you what could go wrong today if nobody looks?",
          options: ["Needs attention on the Overview", "The Academy", "Settings"],
          answer: 0,
          why: "Needs attention gathers unanswered leads, unsigned agreements, unpaid jobs and reports that are due.",
        },
        link: { label: "Open Inspections", href: "/hub/inspections" },
      },
    ],
  },
  {
    id: "plaud",
    title: "Plaud in the field",
    blurb: "Let the recorder take the notes so you can pay attention to the person.",
    tint: "bg-tint-peach",
    icon: "mic",
    badge: "Field Recorder",
    lessons: [
      {
        id: "plaud-calls",
        title: "Record the booking call",
        minutes: 5,
        tool: "Plaud",
        goal: "Stop writing while you talk. Get a transcript you can turn into an order.",
        visual: {
          id: "flow",
          nodes: [
            { icon: "phone", label: "Tell the caller" },
            { icon: "mic", label: "Plaud records" },
            { icon: "note", label: "Copy the summary" },
            { icon: "form", label: "Order form fills in" },
          ],
        },
        steps: [
          "At the start of the call, say you are recording so you can get their details right.",
          "Ask your usual questions: address, closing date, services, access, and what worries them.",
          "After the call, open the note in the Plaud app and copy the summary or the transcript.",
          "Paste it into New inspection, or the Smart inbox, and tap Fill the form.",
        ],
        quiz: {
          q: "What is the first thing to do on a call you plan to record?",
          options: ["Say nothing and record quietly", "Tell the caller you are recording to get their details right", "Ask them to email instead"],
          answer: 1,
          why: "Telling people is good manners, builds trust, and keeps you clear of any doubt about consent.",
        },
        tip: "Ohio generally allows a call to be recorded when one person on it consents. Telling callers anyway is good manners and builds trust. Ask your attorney if you want certainty; this is not legal advice.",
        link: { label: "Paste a note", href: "/hub/inspections/new" },
      },
      {
        id: "plaud-template",
        title: "Make Plaud summaries match the order form",
        minutes: 6,
        tool: "Plaud",
        goal: "Have every Plaud summary come out in the same order as the hub's form.",
        visual: { id: "template" },
        steps: [
          "In the Plaud app, create a custom summary template.",
          "Paste the template below as its instructions and name it Inspection order.",
          "Choose that template whenever you summarize a booking call.",
        ],
        quiz: {
          q: "Why give Plaud a template with fixed headings?",
          options: ["It makes the recording louder", "Every summary lists the same details in the same order, so nothing is missed", "It hides the caller's name"],
          answer: 1,
          why: "A fixed list means the summary always covers address, access, services and dates, and the hub reads it cleanly.",
        },
        prompt: {
          label: "Plaud summary template",
          text: "Summarize this call as an inspection order using exactly these headings, one per line. Write \"not stated\" when the call did not cover something. Do not guess.\n\nClient name:\nClient phone:\nClient email:\nBuyer's agent and brokerage:\nListing agent:\nProperty address, city, ZIP:\nProperty type, year built, square feet, foundation:\nOccupied or vacant; utilities on or off:\nAccess (lockbox, code, who will meet the inspector):\nServices requested:\nPreferred date and time:\nClosing date:\nClient concerns:\nAnything else the inspector should know:",
        },
      },
      {
        id: "plaud-walkthrough",
        title: "Turn the walkthrough into a follow-up",
        minutes: 6,
        tool: "Plaud + AI",
        goal: "Send clients a short recap of what Andy told them on site.",
        visual: {
          id: "flow",
          nodes: [
            { icon: "mic", label: "Record the walkthrough" },
            { icon: "bot", label: "AI drafts a recap" },
            { icon: "report", label: "Check it against the report" },
            { icon: "send", label: "Send from your email" },
          ],
        },
        steps: [
          "Record the walkthrough conversation with the client's okay.",
          "Copy the transcript and run it through the prompt below.",
          "Compare the draft with the actual report. The report is the record; the recap must agree with it.",
          "Send it from your own email once Andy has read it.",
        ],
        quiz: {
          q: "The recap mentions a problem that is not in the report. What do you do?",
          options: ["Send it, more detail is better", "Remove it or check with Andy: the report is the record", "Add it to the report yourself"],
          answer: 1,
          why: "The report is the official document. A recap that says something different creates confusion and risk.",
        },
        prompt: {
          label: "Walkthrough recap prompt",
          text: "You are helping a home inspector write a short follow-up email to a client after the on-site walkthrough. The transcript of the walkthrough is below.\n\nWrite a friendly recap of no more than 150 words that lists the three or four items the inspector said mattered most, in his words, and reminds the client that the full report has the details and photos.\n\nOnly include findings the inspector actually stated in the transcript. Do not add repair costs, code references or advice he did not give. If something is unclear, leave it out.\n\nTranscript:\n",
        },
        practice: {
          intro: "Try it on this made-up walkthrough, or paste one of your own with the client's name left out.",
          inputLabel: "Walkthrough transcript",
          sample:
            "Inspector: So overall the house is in decent shape for its age. Three things I want you to know about. First, the roof. The shingles on the south side are near the end of their life, you can see the granules washing into the gutters. I would have a roofer look at it. Second, in the electrical panel there are two neutral wires under one screw in a few spots, that is something an electrician should correct, it is not expensive. Third, at the back left corner the ground slopes toward the house and the downspout dumps right at the foundation, so extend that downspout and regrade a bit. Client: What about the furnace? Inspector: Furnace ran fine, just change the filter, it is dirty. Everything else is in the report with photos.",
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
    icon: "pen",
    badge: "Prompt Builder",
    lessons: [
      {
        id: "prompt-recipe",
        title: "The four-part prompt",
        minutes: 6,
        tool: "Any assistant",
        goal: "A recipe that works for almost anything you ask an AI to write.",
        visual: { id: "prompt-anatomy" },
        steps: [
          "Who and why: say who you are, who the message is for, and what it is for.",
          "The material: paste the facts it should work from.",
          "The job: say exactly what you want back and how long it should be.",
          "The limits: say what it must not do, such as inventing details or quoting prices.",
        ],
        quiz: {
          q: "Which part of the recipe stops the AI from making up a price?",
          options: ["Who and why", "The material", "The limits"],
          answer: 2,
          why: "Limits are where you say what it must not do. Without them, an AI will happily fill gaps with guesses.",
        },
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
        visual: {
          id: "before-after",
          before: {
            label: "As written in the report",
            text: "Double-tapped neutral conductors observed at the neutral bus bar in the main service panel. Recommend correction by a licensed electrician.",
          },
          after: {
            label: "What the buyer reads",
            text: "In the main electrical panel, a few screws are holding two wires where each should hold one. Over time that connection can loosen and overheat. An electrician can fix it, and it is a common repair.",
          },
        },
        steps: [
          "Copy the finding from the report exactly as Andy wrote it.",
          "Paste it under the prompt below.",
          "Read the result with Andy before sending. He decides how serious it is, not the AI.",
        ],
        quiz: {
          q: "The AI's explanation adds a repair cost that Andy never gave. What do you do?",
          options: ["Leave it in, buyers like numbers", "Take it out: only Andy's findings and figures go to the client", "Double it to be safe"],
          answer: 1,
          why: "A made-up cost can anchor a negotiation on a number nobody stands behind. If Andy did not say it, it does not go out.",
        },
        prompt: {
          label: "Plain-language prompt",
          text: "Below is one finding from a home inspection report, written by the inspector. A first-time buyer has asked what it means.\n\nExplain it in plain language in under 100 words: what the issue is, why it matters, and what kind of professional usually handles it.\n\nKeep the same level of seriousness the inspector used. Do not add new findings, do not estimate repair costs, and do not cite building codes.\n\nFinding:\n",
        },
        practice: {
          intro: "Run the prompt on this sample finding, or paste one of Andy's.",
          inputLabel: "Finding from the report",
          sample: "Double-tapped neutral conductors observed at the neutral bus bar in the main service panel. Recommend correction by a licensed electrician.",
        },
      },
      {
        id: "agent-summary",
        title: "Summarize a report for a busy agent",
        minutes: 5,
        tool: "Any assistant",
        goal: "Give agents the short version they want, which makes you the inspector they call again.",
        visual: {
          id: "flow",
          nodes: [
            { icon: "report", label: "Report summary" },
            { icon: "bot", label: "Five-line overview" },
            { icon: "eye", label: "Check against report" },
            { icon: "users", label: "Send to the agent" },
          ],
        },
        steps: [
          "Confirm the client agreed to share the report with their agent.",
          "Copy the summary section of the finished report and paste it under the prompt below.",
          "Check every line against the report.",
          "Send it to the agent along with the report link.",
        ],
        quiz: {
          q: "Before sending any summary to an agent, what must be true?",
          options: ["The agent asked nicely", "The client agreed their agent can receive the report", "The house is already sold"],
          answer: 1,
          why: "The report belongs to the client. The hub tracks this with the Share the report switch on each job.",
        },
        prompt: {
          label: "Agent summary prompt",
          text: "Below is the summary section of a home inspection report. Write a five-line overview for the buyer's real estate agent.\n\nGroup the items as: safety concerns, major systems, and maintenance. Use the inspector's wording where you can. End with one line saying the full report has photos and details.\n\nInclude only items that appear in the text below. Do not rank the house as good or bad and do not suggest what to negotiate.\n\nReport summary:\n",
        },
        practice: {
          intro: "Run the prompt on this sample summary to see the shape of a good overview.",
          inputLabel: "Report summary",
          sample:
            "1) Roof: architectural shingles near the end of their service life; granule loss and several lifted tabs on the south slope. Recommend evaluation by a licensed roofer. 2) Electrical: double-tapped neutrals in the main panel; no GFCI protection at kitchen countertop receptacles. 3) Plumbing: water heater is 14 years old; no leaks observed. 4) HVAC: furnace operated normally; filter dirty. 5) Exterior: grading slopes toward the foundation at the rear left corner; downspout discharges at the foundation. 6) Maintenance: caulk at tub surround; loose handrail at basement stairs.",
        },
      },
      {
        id: "check-the-ai",
        title: "Trust, and verify",
        minutes: 5,
        tool: "Any assistant",
        goal: "Know where AI goes wrong so it never embarrasses the business.",
        visual: { id: "verify" },
        steps: [
          "AI writes confidently even when it is wrong. Read every word before it goes to a client.",
          "It must never add a finding, a price or a code reference that Andy did not provide.",
          "Your license is on the report. The AI can tidy the wording; the judgment stays Andy's.",
          "Leave out details the task does not need. A reply about scheduling does not need the client's surname or address.",
          "If a draft feels off, say what is wrong and ask again. Asking twice is normal.",
        ],
        quiz: {
          q: "An AI draft reads smoothly and sounds certain. That means it is…",
          options: ["Correct", "Possibly wrong: confident wording is not proof", "Approved by Andy"],
          answer: 1,
          why: "AI sounds equally sure whether it is right or wrong. The only check is reading it against what you know.",
        },
        tip: "A good test: would you be comfortable if the client saw exactly what you pasted into the AI? If not, trim it.",
      },
    ],
  },
  {
    id: "agents",
    title: "Grok and AI agents",
    blurb: "What an assistant can see, how to brief it, and how to connect things safely.",
    tint: "bg-tint-mint",
    icon: "bot",
    badge: "AI Supervisor",
    lessons: [
      {
        id: "what-agents-see",
        title: "What an assistant can and cannot see",
        minutes: 4,
        tool: "Grok, Claude, ChatGPT",
        goal: "Understand why an assistant sometimes seems clueless about your business.",
        visual: { id: "visibility" },
        steps: [
          "An assistant only knows what is in the conversation, plus whatever accounts you have connected to it.",
          "It does not know your schedule, your prices or your clients unless you paste them or connect them.",
          "That is why the hub has a weekly brief: it gives the assistant your week in one paste.",
          "The more specific the material you give it, the more specific and useful the answer.",
        ],
        quiz: {
          q: "You ask Grok which leads to chase this week and get a vague answer. Why?",
          options: ["Grok is broken", "It cannot see your leads until you paste the brief", "You asked on the wrong day"],
          answer: 1,
          why: "The assistant has no window into the hub. Paste the weekly brief and it can answer from your real week.",
        },
        link: { label: "See the weekly brief", href: "/hub/connections" },
      },
      {
        id: "monday-review",
        title: "The Monday business review",
        minutes: 8,
        tool: "Grok",
        goal: "Start each week with a second opinion on where to spend your time.",
        visual: {
          id: "flow",
          nodes: [
            { icon: "copy", label: "Copy the brief" },
            { icon: "bot", label: "Paste into Grok" },
            { icon: "chat", label: "Read the advice" },
            { icon: "check", label: "Act on two things" },
          ],
        },
        steps: [
          "Open Connections and tap Copy brief.",
          "Open Grok, paste the prompt below, then paste the brief underneath it.",
          "Read the answer with a critical eye. It only knows what the brief says.",
          "Pick the two suggestions that make sense and act on them. Ignore the rest.",
        ],
        quiz: {
          q: "What does the weekly brief leave out on purpose?",
          options: ["Fees", "Phone numbers, emails and street addresses", "The days of the week"],
          answer: 1,
          why: "The assistant can advise on your week from first names, cities and services. It never needs contact details.",
        },
        prompt: {
          label: "Monday review prompt",
          text: "You are a practical business advisor for a two-person home inspection company in Southwest Ohio. Below is this week's brief from our business hub.\n\nTell me, in plain language:\n1. Which open leads I should follow up with first, and why.\n2. Any days this week that look too empty or too full.\n3. Which lead sources are bringing the most paid work, and one idea to get more from the best one.\n4. Anything in the list that looks like it could go wrong, such as unsigned agreements.\n\nKeep it under 200 words. Base everything on the brief; if the brief does not say, tell me you cannot tell.\n\nBrief:\n",
        },
        practice: {
          intro: "Run the review right here on this week's brief from your hub.",
          inputLabel: "This week's brief",
          sample: "brief",
        },
        link: { label: "Copy the brief", href: "/hub/connections" },
      },
      {
        id: "connect-safely",
        title: "Connecting email to an assistant, safely",
        minutes: 7,
        tool: "Grok, Claude, ChatGPT",
        goal: "Get the benefit of an assistant that can read your inbox without handing over the keys.",
        visual: { id: "ladder" },
        steps: [
          "Turn on two-step verification for the Gmail account first.",
          "Start with read-only access. Let the assistant find and summarize, and keep sending in your hands.",
          "Ask it for drafts, then send them yourself until you trust its judgment.",
          "Never paste passwords, card numbers or bank details into any assistant.",
          "Check the list of connected apps in your Google account every few months and remove what you no longer use.",
        ],
        quiz: {
          q: "What is the safest first level of access to give an assistant?",
          options: ["Read only", "Send email as you", "Full control of the account"],
          answer: 0,
          why: "Read-only lets it find and summarize while every outgoing message still goes through you.",
        },
        tip: "If you would not hand a new employee the ability to send email as you on day one, do not hand it to an AI on day one either.",
      },
    ],
  },
  {
    id: "growth",
    title: "Habits that grow the business",
    blurb: "Small routines the hub makes easy, each tied to more calls or more referrals.",
    tint: "bg-tint-sand",
    icon: "sprout",
    badge: "Growth Habit",
    lessons: [
      {
        id: "review-habit",
        title: "Never miss a review request",
        minutes: 4,
        tool: "513 Hub",
        goal: "Turn happy clients into the Google reviews that bring the next client.",
        visual: {
          id: "flow",
          nodes: [
            { icon: "report", label: "Report delivered" },
            { icon: "bot", label: "Draft the request" },
            { icon: "send", label: "Send with your link" },
            { icon: "star", label: "New review" },
          ],
        },
        steps: [
          "Open Inspections and tap Ask for review. These are delivered reports with no request sent.",
          "Open a job, tap Write it for me, and add your Google review link at the end.",
          "Send it within a day or two of the report, while the experience is fresh.",
          "Tick Review requested so the job leaves the list.",
        ],
        quiz: {
          q: "When is the best time to ask for a review?",
          options: ["A month later", "Within a day or two of delivering the report", "Before the inspection"],
          answer: 1,
          why: "The walkthrough is fresh, the client is relieved to have answers, and they are most likely to say yes.",
        },
        link: { label: "Open the review queue", href: "/hub/inspections?filter=review" },
      },
      {
        id: "agent-loop",
        title: "Keep your agents warm",
        minutes: 5,
        tool: "513 Hub",
        goal: "Agents send the most work. Make sure the best ones hear from you.",
        visual: {
          id: "flow",
          nodes: [
            { icon: "users", label: "Open Agents" },
            { icon: "send", label: "Thank a referral" },
            { icon: "note", label: "Note how they work" },
            { icon: "chat", label: "Check in when quiet" },
          ],
        },
        steps: [
          "Open Contacts and tap Agents. They are ranked by how many jobs they sent in the last 90 days.",
          "After each referred job, open the agent and send the thank-you draft.",
          "Fill in How they like to work: text or call, which add-ons they expect, who gets the report.",
          "Look for the Gone quiet label and send those agents a friendly check-in.",
        ],
        quiz: {
          q: "An agent who used to send work every month shows Gone quiet. What is the move?",
          options: ["Remove them from Contacts", "Send a short, friendly check-in", "Wait for them to call"],
          answer: 1,
          why: "A warm note with no sales pitch keeps you front of mind. The hub drafts one from the agent's own notes.",
        },
        link: { label: "Open Agents", href: "/hub/contacts?tab=agent" },
      },
      {
        id: "source-roi",
        title: "Know which lead sources pay",
        minutes: 5,
        tool: "513 Hub",
        goal: "Spend your marketing money where the paid inspections come from.",
        visual: { id: "sources" },
        steps: [
          "Every time you add a lead, set the source honestly: website, phone, agent, Google, Angi or repeat client.",
          "On Overview, read Where jobs come from. It counts paid inspections, not just enquiries.",
          "Compare what a source costs you each month with the inspections it produced.",
          "Put more into the top one or two sources, and question any paid source near the bottom.",
        ],
        quiz: {
          q: "Which number tells you whether a paid lead source is worth it?",
          options: ["How many enquiries it sent", "How many paid inspections it produced for what it cost", "How nice its website looks"],
          answer: 1,
          why: "Enquiries that never book cost you time. Paid inspections per dollar is the figure that matters.",
        },
        link: { label: "Open Overview", href: "/hub" },
      },
    ],
  },
];

export const allLessons = tracks.flatMap((track) => track.lessons.map((lesson) => ({ ...lesson, track })));
export const findLesson = (id: string) => allLessons.find((lesson) => lesson.id === id);
