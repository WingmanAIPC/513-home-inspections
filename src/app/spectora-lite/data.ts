// Static sample data for the demo. No database, no live integrations.
export const recording = {
  property: "4127 Winton Rd, Fairfield OH",
  client: "The Patel family",
  started: "9:02 AM",
  length: "1 h 48 min",
};

export type Finding = {
  id: string;
  area: string;
  title: string;
  note: string;
  ts: string; // transcript timestamp
  photo: { label: string; hue: string };
};

export const findings: Finding[] = [
  { id: "f1", area: "Roof", title: "Lifted shingles, south slope", note: "Three tabs lifted near the ridge. Recommend roofer evaluate.", ts: "00:14:22", photo: { label: "IMG_2041 · south slope", hue: "#cdd8ec" } },
  { id: "f2", area: "Electrical", title: "Double-tapped breaker", note: "Breaker 14 in main panel has two conductors. Electrician to correct.", ts: "00:37:05", photo: { label: "IMG_2066 · main panel", hue: "#e3e9f8" } },
  { id: "f3", area: "Plumbing", title: "Slow drain, hall bath sink", note: "Drains slowly; likely partial clog. Monitor or clear.", ts: "00:52:40", photo: { label: "IMG_2079 · hall bath", hue: "#e0f1e8" } },
  { id: "f4", area: "Attic", title: "Insulation displaced at hatch", note: "Approx. 4 sq ft of batts pushed aside. Easy fix.", ts: "01:21:18", photo: { label: "IMG_2102 · attic hatch", hue: "#efede7" } },
];

export const transcript: { ts: string; text: string }[] = [
  { ts: "00:02:10", text: "Starting exterior, front elevation. Siding looks good overall." },
  { ts: "00:14:22", text: "On the south slope, I've got three lifted tabs up by the ridge. Grab a photo of that." },
  { ts: "00:21:47", text: "Gutters are clear, downspouts extended. No notes." },
  { ts: "00:37:05", text: "Main panel, breaker fourteen is double tapped. Two conductors under one lug." },
  { ts: "00:44:30", text: "Kitchen GFCIs all trip and reset fine." },
  { ts: "00:52:40", text: "Hall bath sink is draining slow. Probably a partial clog, nothing major." },
  { ts: "01:08:12", text: "Furnace is a 2016 unit, filter is clean." },
  { ts: "01:21:18", text: "Attic hatch, insulation's pushed aside, maybe four square feet." },
];

export const plan = [
  { time: "8:30 AM", what: "Inspection · 4127 Winton Rd", who: "Andy", clash: false },
  { time: "11:00 AM", what: "Inspection · 88 Pleasant Ave, Hamilton", who: "Andy", clash: true, clashNote: "Overlaps Andy's dentist appointment (11:30 AM) on the family calendar" },
  { time: "1:30 PM", what: "Radon pickup · 210 Main St", who: "Cheryl", clash: false },
  { time: "4:00 PM", what: "Call back: new client inquiry", who: "Cheryl", clash: false },
];

export const needsYou = [
  { id: "n1", text: "Approve the Winton Rd report before it goes to the client" },
  { id: "n2", text: "Agreement for 88 Pleasant Ave is unsigned" },
  { id: "n3", text: "Invoice #1182 marked paid in Spectora, not yet in QuickBooks" },
];

export const quietAgents = [
  { id: "a1", name: "Dana Whitfield", brokerage: "Sibcy Cline", days: 41, email: "dana@example.com" },
  { id: "a2", name: "Marcus Lee", brokerage: "Coldwell Banker", days: 58, email: "marcus@example.com" },
  { id: "a3", name: "Renee Alvarez", brokerage: "Keller Williams", days: 73, email: "renee@example.com" },
];

export const slots = ["15 min Tue 10am", "15 min Wed 2pm", "15 min Thu 9:30am"];
