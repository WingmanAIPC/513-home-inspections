import { addDays, todayISO } from "@/lib/utils";
import type { Contact, HubState, Inspection, Lead, LeadSource, Proposal, SpectoraReport } from "./types";

// SAMPLE DATA. Every person, company and address below is invented so the hub
// has something realistic to show. Dates are generated relative to today so the
// demo always looks current. Bump STATE_VERSION to force a reseed.

export const STATE_VERSION = 7;

/** Placeholder fees so intake can total a job. The owners set real ones in Settings. */
export const SAMPLE_FEES: Record<string, number> = {
  "residential-home-inspection": 425,
  "new-construction-pre-drywall": 300,
  "wdi-termite": 95,
  "investor-5-point": 250,
  "radon-testing": 175,
  "11-month-warranty": 375,
  "sewer-scope": 225,
  "mold-testing": 250,
  "pool-spa": 150,
  "pre-listing": 400,
};

// Small seeded generator so the sample set is identical on every device.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = [
  "Megan", "Tyler", "Priya", "Jordan", "Alicia", "Marcus", "Hannah", "Devon", "Rachel", "Omar",
  "Kelsey", "Brandon", "Nina", "Caleb", "Tasha", "Erik", "Lauren", "Darius", "Sofia", "Grant",
  "Jenna", "Malik", "Abby", "Trevor", "Leah", "Andre", "Paige", "Wes", "Camila", "Noah",
];
const LAST = [
  "Hartley", "Brooks", "Raman", "Sutter", "Vance", "Delgado", "Whitfield", "Okafor", "Lindqvist",
  "Pruitt", "Castillo", "Emerson", "Yoder", "Banerjee", "Kowalski", "Stanton", "Maddox", "Reyes",
  "Holloway", "Fenwick", "Albright", "Nakamura", "Thorne", "Gallagher",
];
const STREETS = [
  "Winton Ridge Ln", "Mill Creek Ct", "Harvest Glen Dr", "Sycamore Bend", "Old Stone Rd",
  "Kettering Oaks Dr", "Foxfield Way", "Briar Hollow Ct", "Liberty Knoll Dr", "Canal View Ave",
  "Tall Timber Trl", "Meadowlark Pl", "Pleasant Ridge Ave", "Shaker Run Blvd", "Indian Meadow Dr",
  "Fairway Crossing", "Deerfield Commons", "Whispering Pine Ct", "Rolling Hills Dr", "Elm Terrace",
];
const PLACES: [string, string][] = [
  ["Fairfield", "45014"], ["Hamilton", "45013"], ["West Chester", "45069"], ["Mason", "45040"],
  ["Middletown", "45044"], ["Lebanon", "45036"], ["Springboro", "45066"], ["Loveland", "45140"],
  ["Blue Ash", "45242"], ["Monroe", "45050"], ["Oxford", "45056"], ["Milford", "45150"],
  ["Cincinnati", "45239"], ["Springdale", "45246"], ["Trenton", "45067"], ["Franklin", "45005"],
];

const AGENTS: Omit<Contact, "createdAt">[] = [
  { id: "ag_1", type: "agent", name: "Dana Whitlock", company: "Queen City Home Group", phone: "(513) 555-0142", email: "dana@example.com", city: "West Chester", notes: "Prefers text. Sends mostly first-time buyers and always wants radon added." },
  { id: "ag_2", type: "agent", name: "Luis Ferreira", company: "Miami Valley Residential", phone: "(937) 555-0117", email: "luis@example.com", city: "Springboro", notes: "New construction specialist. Books pre-drywall and 11-month together." },
  { id: "ag_3", type: "agent", name: "Brooke Ansel", company: "Tri-County Realty Partners", phone: "(513) 555-0188", email: "brooke@example.com", city: "Fairfield", notes: "Listing agent. Good source for pre-listing inspections." },
  { id: "ag_4", type: "agent", name: "Samir Qureshi", company: "Riverbend Real Estate", phone: "(513) 555-0163", email: "samir@example.com", city: "Mason", notes: "Works with investors. Asks for the 5-point with same-day turnaround." },
  { id: "ag_5", type: "agent", name: "Kara Linden", company: "Butler County Homes", phone: "(513) 555-0129", email: "kara@example.com", city: "Hamilton", notes: "Met at the August broker open. Has sent two clients so far." },
  { id: "ag_6", type: "agent", name: "Nate Abernathy", company: "Queen City Home Group", phone: "(513) 555-0175", email: "nate@example.com", city: "Cincinnati", notes: "Mostly a listing agent. Quick to share lockbox codes." },
  { id: "ag_7", type: "agent", name: "Rosa Villanueva", company: "Warren County Realty", phone: "(513) 555-0111", email: "rosa@example.com", city: "Lebanon", notes: "Sent steady work in the spring, then nothing since. Worth a check-in." },
  { id: "ag_8", type: "agent", name: "Greg Tanaka", company: "Tri-County Realty Partners", phone: "(513) 555-0138", email: "greg@example.com", city: "Mason", notes: "" },
];

// Who refers how much. Rosa only appears in older jobs, so she shows up as "gone quiet".
const REFERRERS = ["ag_4", "ag_4", "ag_4", "ag_2", "ag_2", "ag_2", "ag_3", "ag_3", "ag_5", "ag_5", "ag_1", "ag_1", "ag_8"];
const LISTERS = ["ag_6", "ag_6", "ag_3", "ag_8", "ag_1", "ag_5"];

const TRADES: Omit<Contact, "createdAt">[] = [
  { id: "tr_1", type: "trade", name: "Pete Hollowell", company: "Hollowell Roofing", specialty: "Roofing", phone: "(513) 555-0171", email: "office@example.com", city: "Hamilton", notes: "Free estimates within 48 hours." },
  { id: "tr_2", type: "trade", name: "Angela Moss", company: "Clearline Radon", specialty: "Radon mitigation", phone: "(513) 555-0104", email: "angela@example.com", city: "Fairfield", notes: "Licensed mitigator. Can usually install before closing." },
  { id: "tr_3", type: "trade", name: "Ray Dombrowski", company: "Dombrowski Drain & Sewer", specialty: "Sewer & drain", phone: "(513) 555-0156", email: "ray@example.com", city: "Middletown", notes: "Handles line repairs and replacements found on sewer scopes." },
  { id: "tr_4", type: "trade", name: "Tina Okoye", company: "Brightline Electric", specialty: "Electrical", phone: "(513) 555-0133", email: "tina@example.com", city: "West Chester", notes: "Panel replacements and safety corrections." },
  { id: "tr_5", type: "trade", name: "Cole Brandt", company: "Brandt Foundation & Waterproofing", specialty: "Foundation", phone: "(937) 555-0190", email: "cole@example.com", city: "Franklin", notes: "Structural engineer on staff for evaluations." },
];

const SOURCE_WEIGHTS: [LeadSource, number][] = [
  ["Agent referral", 0.44], ["Website", 0.23], ["Google Business", 0.15],
  ["Phone call", 0.08], ["Angi", 0.05], ["Repeat client", 0.05],
];

export function buildSeed(): HubState {
  const rand = mulberry32(513);
  const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)]!;
  const today = todayISO();
  const at = (days: number, hour = 9) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(hour, 0, 0, 0);
    return date.toISOString();
  };
  const minutesAgo = (mins: number) => new Date(Date.now() - mins * 60_000).toISOString();

  const contacts: Contact[] = [
    ...AGENTS.map((agent) => ({ ...agent, createdAt: at(-200) })),
    ...TRADES.map((trade) => ({ ...trade, createdAt: at(-180) })),
  ];
  const inspections: Inspection[] = [];
  let n = 0;

  const makeClient = (createdAt: string, city: string, forced?: string): Contact => {
    const name = forced ?? `${pick(FIRST)} ${pick(LAST)}`;
    const client: Contact = {
      id: `cl_${++n}`,
      type: "client",
      name,
      phone: `(513) 555-${String(1000 + Math.floor(rand() * 8999))}`,
      email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
      city,
      notes: "",
      createdAt,
    };
    contacts.push(client);
    return client;
  };

  const randomServices = () => {
    const roll = rand();
    if (roll < 0.1) return ["investor-5-point"];
    if (roll < 0.17) return ["new-construction-pre-drywall"];
    if (roll < 0.22) return ["11-month-warranty"];
    if (roll < 0.27) return ["pre-listing"];
    const list = ["residential-home-inspection"];
    if (rand() < 0.52) list.push("radon-testing");
    if (rand() < 0.3) list.push("wdi-termite");
    if (rand() < 0.24) list.push("sewer-scope");
    if (rand() < 0.07) list.push("mold-testing");
    return list;
  };
  const randomSource = () => {
    let roll = rand();
    for (const [source, weight] of SOURCE_WEIGHTS) {
      if ((roll -= weight) <= 0) return source;
    }
    return "Website" as LeadSource;
  };
  const feeFor = (services: string[]) => services.reduce((sum, id) => sum + (SAMPLE_FEES[id] ?? 0), 0);

  // Past jobs: roughly four to five a week over the last six months.
  for (let offset = -175; offset < 0; offset++) {
    const date = addDays(today, offset);
    const weekday = new Date(`${date}T12:00:00`).getDay();
    if (weekday === 0) continue;
    const jobsToday = rand() < (weekday === 6 ? 0.3 : 0.62) ? (rand() < 0.28 ? 2 : 1) : 0;
    for (let slot = 0; slot < jobsToday; slot++) {
      const [city, zip] = pick(PLACES);
      const services = randomServices();
      const source = randomSource();
      const client = makeClient(at(offset - 6), city);
      inspections.push({
        id: `in_${inspections.length + 1}`,
        clientId: client.id,
        agentId: source === "Agent referral" ? (offset < -75 && rand() < 0.4 ? "ag_7" : pick(REFERRERS)) : undefined,
        listingAgentId: services[0] !== "pre-listing" && rand() < 0.38 ? pick(LISTERS) : undefined,
        shareWithAgent: source === "Agent referral",
        address: `${100 + Math.floor(rand() * 8900)} ${pick(STREETS)}`,
        city,
        zip,
        propertyType: services[0] === "new-construction-pre-drywall" ? "New construction" : rand() < 0.14 ? "Condo / townhome" : "Single family",
        yearBuilt: services[0] === "new-construction-pre-drywall" ? undefined : 1948 + Math.floor(rand() * 76),
        sqft: 1100 + Math.floor(rand() * 26) * 100,
        foundation: pick(["Basement", "Basement", "Crawl space", "Slab"] as const),
        occupied: rand() < 0.6,
        utilitiesOn: true,
        access: pick(["Supra lockbox on front door", "Agent will meet on site", "Seller home, knock first", "Code lock, see notes"]),
        services,
        fee: feeFor(services),
        date,
        start: slot === 0 ? "09:00" : "13:30",
        durationMin: services.includes("residential-home-inspection") ? 180 : 120,
        source,
        notes: "",
        createdAt: at(offset - 6),
        agreementSigned: true,
        paid: true,
        inspected: true,
        reportSent: true,
        reviewRequested: offset < -4,
      });
    }
  }

  // This week and next: written by hand so the Today and Schedule views tell a story.
  const upcoming: (Partial<Inspection> & { client: string; day: number; services: string[]; city: string; zip: string; address: string })[] = [
    { client: "Megan Hartley", day: 0, start: "09:00", address: "5821 Winton Ridge Ln", city: "Fairfield", zip: "45014", services: ["residential-home-inspection", "radon-testing", "wdi-termite"], agentId: "ag_1", listingAgentId: "ag_6", source: "Agent referral", yearBuilt: 1987, sqft: 2150, foundation: "Basement", agreementSigned: true, paid: true, inspected: true, access: "Supra lockbox on front door. Buyers arriving at 11:30 for the walkthrough.", notes: "First-time buyers. Asked specifically about the roof age." },
    { client: "Jordan Sutter", day: 0, start: "13:30", address: "214 Canal View Ave", city: "Hamilton", zip: "45013", services: ["investor-5-point"], agentId: "ag_4", source: "Agent referral", yearBuilt: 1954, sqft: 1320, foundation: "Crawl space", occupied: false, agreementSigned: true, paid: false, access: "Vacant. Code lock 4-1-9-0 on side door.", notes: "Duplex, investor wants numbers tonight." },
    { client: "Priya Raman", day: 1, start: "09:00", address: "7340 Liberty Knoll Dr", city: "West Chester", zip: "45069", services: ["residential-home-inspection", "radon-testing", "sewer-scope"], source: "Website", yearBuilt: 1996, sqft: 2840, foundation: "Basement", agreementSigned: true, paid: true, access: "Seller home, knock first.", notes: "Closing in 12 days." },
    { client: "Tyler Brooks", day: 1, start: "14:00", address: "Lot 42, Shaker Run Blvd", city: "Lebanon", zip: "45036", services: ["new-construction-pre-drywall"], agentId: "ag_2", source: "Agent referral", propertyType: "New construction", sqft: 3100, foundation: "Basement", occupied: false, utilitiesOn: false, agreementSigned: false, paid: false, access: "Meet superintendent at the model home first.", notes: "Builder allows a two-hour window only." },
    { client: "Alicia Vance", day: 2, start: "09:30", address: "1190 Sycamore Bend", city: "Mason", zip: "45040", services: ["residential-home-inspection", "pool-spa", "radon-testing"], source: "Google Business", yearBuilt: 2004, sqft: 3400, foundation: "Basement", agreementSigned: false, paid: false, access: "Agent will meet on site.", notes: "" },
    { client: "Marcus Delgado", day: 3, start: "09:00", address: "68 Elm Terrace", city: "Middletown", zip: "45044", services: ["pre-listing"], agentId: "ag_3", source: "Agent referral", yearBuilt: 1962, sqft: 1680, foundation: "Basement", agreementSigned: true, paid: false, access: "Owner home all day.", notes: "Listing goes live the following Thursday." },
    { client: "Hannah Whitfield", day: 4, start: "10:00", address: "3015 Harvest Glen Dr", city: "Springboro", zip: "45066", services: ["11-month-warranty"], source: "Repeat client", yearBuilt: 2025, sqft: 2600, foundation: "Basement", agreementSigned: true, paid: true, access: "Owner home.", notes: "We did her pre-drywall last year." },
    { client: "Devon Okafor", day: 6, start: "09:00", address: "452 Old Stone Rd", city: "Loveland", zip: "45140", services: ["residential-home-inspection", "sewer-scope", "mold-testing"], source: "Phone call", yearBuilt: 1941, sqft: 1900, foundation: "Basement", agreementSigned: false, paid: false, access: "Supra lockbox on back door.", notes: "Musty smell in basement per buyer." },
    { client: "Rachel Lindqvist", day: 7, start: "13:00", address: "909 Meadowlark Pl", city: "Monroe", zip: "45050", services: ["residential-home-inspection", "radon-testing"], agentId: "ag_5", listingAgentId: "ag_3", source: "Agent referral", yearBuilt: 2011, sqft: 2300, foundation: "Slab", agreementSigned: false, paid: false, access: "Agent will meet on site.", notes: "" },
  ];
  // Offsets count working days, so nothing in the sample lands on a Sunday (the office is closed).
  const workingDay = (n: number) => {
    let offset = 0;
    for (let remaining = n; remaining > 0; ) {
      offset += 1;
      if (new Date(`${addDays(today, offset)}T12:00:00`).getDay() !== 0) remaining -= 1;
    }
    return offset;
  };
  for (const { client, day: workDays, ...job } of upcoming) {
    const day = workingDay(workDays);
    const person = makeClient(at(day - 5), job.city, client);
    inspections.push({
      id: `in_${inspections.length + 1}`,
      clientId: person.id,
      propertyType: "Single family",
      foundation: "Basement",
      occupied: true,
      utilitiesOn: true,
      access: "",
      start: "09:00",
      durationMin: job.services.includes("residential-home-inspection") ? 180 : 120,
      source: "Website",
      notes: "",
      createdAt: at(day - 5),
      agreementSigned: false,
      paid: false,
      inspected: false,
      reportSent: false,
      reviewRequested: false,
      shareWithAgent: Boolean(job.agentId),
      ...job,
      fee: feeFor(job.services),
      date: addDays(today, day),
    });
  }

  const leads: Lead[] = [
    { id: "ld_1", name: "Nina Castillo", phone: "(513) 555-2284", email: "nina.castillo@example.com", source: "Website", services: ["residential-home-inspection", "radon-testing"], address: "4417 Foxfield Way", city: "Mason", message: "We just went under contract and close in three weeks. Looking for a full inspection plus radon. Is next week possible?", stage: "new", createdAt: minutesAgo(22), preferredDate: addDays(today, 5), notes: "" },
    { id: "ld_2", name: "Caleb Emerson", phone: "(513) 555-7310", email: "", source: "Phone call", services: ["sewer-scope"], address: "", city: "Hamilton", message: "Missed call, left a voicemail. Wants a price for a sewer scope on a 1958 ranch he is buying.", stage: "new", createdAt: minutesAgo(74), notes: "" },
    { id: "ld_3", name: "Tasha Yoder", phone: "(937) 555-4409", email: "tasha.yoder@example.com", source: "Angi", services: ["mold-testing"], address: "88 Briar Hollow Ct", city: "Franklin", message: "Homeowner, not buying or selling. Musty smell in a finished basement after the spring rain.", stage: "new", createdAt: minutesAgo(205), notes: "" },
    { id: "ld_4", name: "Erik Banerjee", phone: "(513) 555-9021", email: "erik.b@example.com", source: "Agent referral", services: ["residential-home-inspection", "wdi-termite"], address: "2260 Tall Timber Trl", city: "Fairfield", message: "VA loan, so the termite inspection is required. Agent is Dana Whitlock.", stage: "contacted", createdAt: at(-1, 15), agentName: "Dana Whitlock", preferredDate: addDays(today, 4), notes: "Left voicemail and texted the booking link." },
    { id: "ld_5", name: "Lauren Kowalski", phone: "(513) 555-6652", email: "lauren.k@example.com", source: "Google Business", services: ["pre-listing"], address: "731 Pleasant Ridge Ave", city: "Cincinnati", message: "Thinking about listing in the spring and want to know what needs fixing first.", stage: "contacted", createdAt: at(-2, 11), notes: "Wants to talk after 5 pm." },
    { id: "ld_6", name: "Darius Stanton", phone: "(513) 555-3178", email: "dstanton@example.com", source: "Website", services: ["investor-5-point"], address: "Three properties, addresses to follow", city: "Middletown", message: "Buying three rentals as a package. Can you do all three in one day?", stage: "quoted", createdAt: at(-3, 10), notes: "Quoted a three-property day rate. Waiting on his lender." },
    { id: "ld_7", name: "Sofia Maddox", phone: "(513) 555-8840", email: "sofia.maddox@example.com", source: "Agent referral", services: ["new-construction-pre-drywall", "11-month-warranty"], address: "Lot 17, Deerfield Commons", city: "Lebanon", message: "Building with a production builder, framing starts next month.", stage: "quoted", createdAt: at(-4, 14), agentName: "Luis Ferreira", notes: "Quoted the pre-drywall and warranty bundle." },
    { id: "ld_8", name: "Priya Raman", phone: "(513) 555-4471", email: "priya.raman@example.com", source: "Website", services: ["residential-home-inspection", "radon-testing", "sewer-scope"], address: "7340 Liberty Knoll Dr", city: "West Chester", message: "Booked through the site.", stage: "booked", createdAt: at(-5, 9), notes: "" },
    { id: "ld_9", name: "Grant Reyes", phone: "(513) 555-1206", email: "grant.reyes@example.com", source: "Phone call", services: ["residential-home-inspection"], address: "", city: "Oxford", message: "Price shopping. Went with a cheaper inspector.", stage: "lost", createdAt: at(-6, 13), notes: "Lost on price. Worth a follow-up in a month." },
  ];

  const jobAt = (address: string) => inspections.find((job) => job.address === address);
  const megan = jobAt("5821 Winton Ridge Ln");
  const jordan = jobAt("214 Canal View Ave");
  const alicia = jobAt("1190 Sycamore Bend");

  const reports: SpectoraReport[] = megan
    ? [
        {
          inspectionId: megan.id,
          areas: ["Roof", "Exterior", "Structure / foundation", "Electrical", "Plumbing", "Heating", "Interior"],
          transcript: [
            "00:02:10 Starting exterior, front elevation. Siding looks good overall.",
            "00:14:22 South slope, shingles are curling and losing granules. Grab a photo of that.",
            "00:21:47 Gutters are clear, downspouts extended. No notes.",
            "00:37:05 Main panel, breaker fourteen is double tapped. Two conductors under one lug.",
            "00:44:30 Kitchen GFCIs all trip and reset fine.",
            "00:52:40 Water heater is a gas unit, no drip leg on the supply. Note that.",
            "01:08:12 Furnace is a 2016 unit, filter is clean.",
            "01:21:18 East foundation wall, vertical crack, maybe an eighth inch. No displacement.",
          ].join("\n"),
          updatedAt: at(0, 13),
          findings: [
            {
              id: "fn_sample_roof",
              area: "Roof",
              title: "Worn, curling shingles",
              note: "Granule loss and curling tabs on the south slope. A roofer should evaluate. The buyers asked about the roof age.",
              photo: "roof-south.jpg",
              photoSrc: "/spectora-lite/samples/roof.jpg",
              at: "00:14:22",
              action: "repair",
            },
            {
              id: "fn_sample_panel",
              area: "Electrical",
              title: "Double-tapped breaker",
              note: "Breaker 14 in the main panel has two conductors under one lug. An electrician should correct it.",
              photo: "panel.jpg",
              photoSrc: "/spectora-lite/samples/panel.jpg",
              at: "00:37:05",
              action: "safety",
            },
            {
              id: "fn_sample_heater",
              area: "Plumbing",
              title: "No drip leg on the gas line",
              note: "The gas supply at the water heater has no sediment trap. A plumber should add one.",
              photo: "water-heater.jpg",
              photoSrc: "/spectora-lite/samples/water-heater.jpg",
              at: "00:52:40",
              action: "repair",
            },
            {
              id: "fn_sample_crack",
              area: "Structure / foundation",
              title: "Vertical crack, east wall",
              note: "About 1/8 inch wide, with no displacement. Seal it and keep an eye on it.",
              photo: "foundation.jpg",
              photoSrc: "/spectora-lite/samples/foundation.jpg",
              at: "01:21:18",
              action: "watch",
            },
          ],
        },
      ]
    : [];

  const proposals: Proposal[] = [];
  if (jordan) {
    proposals.push({
      id: "ib_sample_plaud",
      createdAt: minutesAgo(40),
      source: "plaud",
      kind: "report",
      summary: "Voice note from the Canal View walkthrough.",
      report: {
        inspectionId: jordan.id,
        address: "214 Canal View Ave, Hamilton",
        transcript: [
          "00:06:10 Roof covering is worn on the south slope, with granule loss. A roofer should price it before the investor makes an offer.",
          "00:18:40 Main panel, breaker 12 is double tapped.",
          "00:31:05 The gas line at the water heater has no drip leg.",
          "00:40:12 Furnace fired. Filter is clean.",
        ].join("\n"),
        areas: ["Roof", "Electrical", "Plumbing"],
        findings: [
          {
            area: "Roof",
            title: "Worn shingles on the south slope",
            note: "Granule loss. A roofer should price repairs before the investor writes an offer.",
            photo: "roof-south.jpg",
            action: "repair",
          },
          {
            area: "Electrical",
            title: "Double-tapped breaker",
            note: "Breaker 12 has two conductors under one lug.",
            photo: "panel.jpg",
            at: "00:18:40",
            action: "safety",
          },
          {
            area: "Plumbing",
            title: "No drip leg on the gas line",
            note: "The water heater supply has no sediment trap.",
            photo: "",
            at: "00:31:05",
            action: "repair",
          },
        ],
      },
    });
  }
  proposals.push({
    id: "ib_sample_lead",
    createdAt: minutesAgo(18),
    source: "assistant",
    kind: "lead",
    summary: "Wes Gallagher called about a pre-listing in Fairfield.",
    lead: {
      name: "Wes Gallagher",
      phone: "(513) 555-0144",
      email: "wes.gallagher@example.com",
      source: "Phone call",
      services: ["pre-listing"],
      address: "18 Fairway Crossing",
      city: "Fairfield",
      message: "Thinking of listing in the spring. Wants a walkthrough before he talks to an agent.",
      stage: "new",
      notes: "Sample note from the assistant. Not a real client.",
      preferredDate: addDays(today, 9),
    },
  });
  if (alicia) {
    proposals.push({
      id: "ib_sample_schedule",
      createdAt: minutesAgo(9),
      source: "assistant",
      kind: "schedule",
      summary: "Move Alicia Vance to 11:00. Her agent is running late.",
      schedule: {
        inspectionId: alicia.id,
        address: "1190 Sycamore Bend, Mason",
        start: "11:00",
        access: "Agent will meet on site, now arriving closer to 11.",
      },
    });
  }

  return {
    version: STATE_VERSION,
    leads,
    contacts,
    inspections,
    fees: { ...SAMPLE_FEES },
    lessonsDone: [],
    toursSeen: [],
    activity: [],
    templates: [],
    documents: [],
    inspectorSignature: "",
    reports,
    proposals,
  };
}
