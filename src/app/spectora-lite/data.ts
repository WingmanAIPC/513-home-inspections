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
  photo: { src: string; alt: string };
};

// SAMPLE PHOTOS: openly licensed stand-ins, not from any inspector's report.
// To use 513's own photos, drop files in /public/spectora-lite/samples/ (or
// point src at Spectora/Plaud photo URLs) and update `src` + `alt` below.
// Sources (Wikimedia Commons, resized to 720px):
//  roof.jpg         "Failure of asphalt shingles allowing roof leakage" by DMahalko, CC BY-SA 3.0
//                   https://commons.wikimedia.org/wiki/File:Failure_of_asphalt_shingles_allowing_roof_leakage.JPG
//  panel.jpg        "Eaton circuit breaker panel open" by BrokenSphere, CC BY-SA 3.0
//                   https://commons.wikimedia.org/wiki/File:Eaton_circuit_breaker_panel_open.JPG
//  water-heater.jpg "Rheem home gas water heater tank - newly installed" by Tim Evanson, CC BY-SA 2.0
//                   https://commons.wikimedia.org/wiki/File:Rheem_home_gas_water_heater_tank_-_newly_installed.jpg
//  foundation.jpg   "Detail of vertical crack in concrete retaining wall at Medway Park..." by Sunolafjagtenben-hur, CC0
//                   https://commons.wikimedia.org/wiki/File:Detail_of_vertical_crack_in_concrete_retaining_wall_at_Medway_Park_Sports_Centre,_Gillingham,_Kent,_England.jpg
export const findings: Finding[] = [
  { id: "f1", area: "Roof", title: "Worn, curling shingles", note: "Granule loss and curling tabs on the south slope. Recommend a roofer evaluate.", ts: "00:14:22", photo: { src: "/spectora-lite/samples/roof.jpg", alt: "Worn asphalt shingles with curling tabs" } },
  { id: "f2", area: "Electrical", title: "Double-tapped breaker", note: "Breaker 14 in the main panel has two conductors. Electrician to correct.", ts: "00:37:05", photo: { src: "/spectora-lite/samples/panel.jpg", alt: "Open residential breaker panel" } },
  { id: "f3", area: "Water heater", title: "No drip leg on gas line", note: "Gas supply lacks a sediment trap. Plumber to add one.", ts: "00:52:40", photo: { src: "/spectora-lite/samples/water-heater.jpg", alt: "Gas tank water heater in a basement" } },
  { id: "f4", area: "Foundation", title: "Vertical crack, east wall", note: "About 1/8 in. wide, no displacement. Seal and monitor.", ts: "01:21:18", photo: { src: "/spectora-lite/samples/foundation.jpg", alt: "Vertical crack running through a masonry wall" } },
];

export const transcript: { ts: string; text: string }[] = [
  { ts: "00:02:10", text: "Starting exterior, front elevation. Siding looks good overall." },
  { ts: "00:14:22", text: "South slope, shingles are curling and losing granules. Grab a photo of that." },
  { ts: "00:21:47", text: "Gutters are clear, downspouts extended. No notes." },
  { ts: "00:37:05", text: "Main panel, breaker fourteen is double tapped. Two conductors under one lug." },
  { ts: "00:44:30", text: "Kitchen GFCIs all trip and reset fine." },
  { ts: "00:52:40", text: "Water heater's a gas unit, no drip leg on the supply. Note that." },
  { ts: "01:08:12", text: "Furnace is a 2016 unit, filter is clean." },
  { ts: "01:21:18", text: "East foundation wall, vertical crack, maybe an eighth inch. No displacement." },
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

// TODO before the demo: these first names are placeholders. Cheryl needs to OK
// the names shown (especially "Renee", used in the draft email) before showing this.
export const quietAgents = [
  { id: "a1", name: "Dana", role: "realtor", days: 41 },
  { id: "a2", name: "Marcus", role: "realtor", days: 58 },
  { id: "a3", name: "Renee", role: "realtor", days: 73 },
];

export const slots = ["15 min Tue 10am", "15 min Wed 2pm", "15 min Thu 9:30am"];
