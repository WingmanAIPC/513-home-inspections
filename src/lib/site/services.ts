// Service catalogue. Slugs match the URLs on the current site so existing
// Google rankings and inbound links keep working after the switch.

export type ServiceIcon =
  | "home"
  | "frame"
  | "bug"
  | "chart"
  | "radon"
  | "calendar"
  | "scope"
  | "flask"
  | "waves"
  | "clipboard";

export type Service = {
  slug: string;
  name: string;
  shortName: string;
  icon: ServiceIcon;
  /** Exact <title>, kept in line with the current site's titles. */
  seoTitle: string;
  metaDescription: string;
  summary: string;
  headline: string;
  intro: string;
  what: string;
  covers: string[];
  benefits: string[];
  faqs: { q: string; a: string }[];
  audience: string;
};

const AREA = "Fairfield, Cincinnati & Dayton OH";

export const services: Service[] = [
  {
    slug: "residential-home-inspection",
    name: "Residential Home Inspections",
    shortName: "Residential",
    icon: "home",
    seoTitle: `Residential Home Inspection in ${AREA} | 513 Home Inspections`,
    metaDescription:
      "Full residential home inspections in Fairfield, Cincinnati and Dayton. Roof to foundation, same-day digital report, walkthrough with the inspector.",
    summary:
      "A complete roof-to-foundation review of every major system, for buyers and sellers.",
    headline: "See the whole house clearly before you sign.",
    intro:
      "A home inspection is the one moment in a purchase where someone works only for you. Andy goes through the structure and every major system, then explains what he found in plain terms: what is urgent, what can wait, and what is simply normal for a house of that age.",
    what: "A visual, non-invasive evaluation of the home's structure and systems, carried out to the InterNACHI Standards of Practice by a licensed Ohio inspector. You get a photo-rich digital report the same day.",
    covers: [
      "Roof, flashing, gutters and downspouts",
      "Foundation and structural framing",
      "Electrical service, panel and wiring",
      "Plumbing supply, drains and water heater",
      "Heating and cooling equipment",
      "Attic, insulation and ventilation",
      "Basement and crawl space",
      "Siding, trim, grading and drainage",
      "Windows, doors and garage",
      "Kitchen and bathroom fixtures",
      "Fireplace and chimney (visual)",
      "Decks, porches and patios",
    ],
    benefits: [
      "Digital report with photos, the same day",
      "On-site walkthrough of every finding",
      "25+ years of construction judgment behind each call",
      "Straight answers, with nothing to sell you afterward",
    ],
    faqs: [
      {
        q: "How long will the inspection take?",
        a: "Plan on roughly 2.5 to 4 hours. Larger and older homes sit at the upper end of that range.",
      },
      {
        q: "Should I be there?",
        a: "Yes, if you can. Seeing an issue in person while Andy explains it is worth more than any photo in a report.",
      },
      {
        q: "When does the report arrive?",
        a: "The same day as the inspection, by email, with photos and clear descriptions.",
      },
      {
        q: "What happens if you find problems?",
        a: "Every house has some. The report separates safety and big-ticket items from routine maintenance so you and your agent can decide what to negotiate.",
      },
    ],
    audience: "Buyers and sellers",
  },
  {
    slug: "new-construction-pre-drywall",
    name: "New Construction & Pre-Drywall",
    shortName: "Pre-Drywall",
    icon: "frame",
    seoTitle:
      "New Construction & Pre-Drywall Inspection | Fairfield & Cincinnati OH | 513 Home Inspections",
    metaDescription:
      "Pre-drywall and new construction inspections in Southwest Ohio. Independent review of framing, rough-ins and weather barriers before walls close.",
    summary:
      "An independent look at framing and rough-ins while everything is still open and fixable.",
    headline: "Check the work before the walls hide it.",
    intro:
      "Once drywall goes up, most of a house disappears for good. A pre-drywall inspection puts a builder's eye on the framing, wiring, plumbing and ductwork while corrections are still quick and inexpensive. Andy spent 25 years on job sites, so he knows where crews tend to rush.",
    what: "A phase inspection scheduled after framing and mechanical rough-ins are complete and before insulation and drywall. It also suits major remodels where walls have been opened.",
    covers: [
      "Framing, headers and load paths",
      "Rough-in electrical wiring and boxes",
      "Rough-in plumbing supply and drain lines",
      "HVAC ductwork and equipment placement",
      "Insulation coverage (when installed)",
      "Vapor and weather barriers",
      "Window and door rough openings",
      "Fire blocking and draft stopping",
      "Foundation and slab",
      "Exterior sheathing",
      "Garage fire separation",
      "Stair framing and guards",
    ],
    benefits: [
      "Problems fixed while access is easy",
      "Photo record of what is inside your walls",
      "A written list to hand your builder",
      "Works for new builds and remodels",
    ],
    faqs: [
      {
        q: "When should I book it?",
        a: "Right after rough-in electrical, plumbing and HVAC are finished and before insulation. Your builder's superintendent can tell you the window, and it is often only a few days.",
      },
      {
        q: "Will my builder allow it?",
        a: "Most do. Ask early so the visit can be added to the schedule; a third-party inspection is a normal request.",
      },
      {
        q: "Do I still need a final inspection?",
        a: "We recommend both. Pre-drywall covers what gets hidden; the final inspection covers finished systems before closing.",
      },
    ],
    audience: "New-build buyers and remodelers",
  },
  {
    slug: "wdi-termite",
    name: "WDI / Termite Inspections",
    shortName: "WDI / Termite",
    icon: "bug",
    seoTitle: `WDI & Termite Inspection in ${AREA} | 513 Home Inspections`,
    metaDescription:
      "Licensed wood-destroying insect inspections in Southwest Ohio. Termites, carpenter ants and more, documented for your lender and your peace of mind.",
    summary:
      "A licensed check for termites and other wood-destroying insects, often required by lenders.",
    headline: "Find wood-destroying insects before they find your budget.",
    intro:
      "Termites and carpenter ants do their damage out of sight, usually for years. A wood-destroying insect inspection looks for live activity, old damage and the conditions that invite both, and gives you the documentation many loans require.",
    what: "A visual inspection of accessible areas for evidence of termites, carpenter ants, carpenter bees and wood-boring beetles, performed under Ohio Termite License #174447.",
    covers: [
      "Foundation walls and sill plates",
      "Crawl space and basement framing",
      "Mud tubes, frass and exit holes",
      "Wood-to-soil contact points",
      "Moisture conditions that attract insects",
      "Garage, porch and deck framing",
      "Evidence of prior treatment",
    ],
    benefits: [
      "Documentation for VA, FHA and other loans that ask for it",
      "Done during the home inspection, one appointment",
      "Clear photos of anything found",
      "Guidance on next steps if activity is present",
    ],
    faqs: [
      {
        q: "Does my loan require this?",
        a: "VA loans commonly do, and other lenders may depending on the property. Your loan officer can confirm; we can add it to any inspection.",
      },
      {
        q: "What if you find activity?",
        a: "The report notes where and what was seen. Treatment is done by a licensed pest control company, and it is typically something to raise with the seller.",
      },
    ],
    audience: "Buyers, especially VA and FHA",
  },
  {
    slug: "investor-5-point",
    name: "Investor 5-Point Inspection",
    shortName: "Investor 5-Point",
    icon: "chart",
    seoTitle: `Investor 5-Point Inspection | ${AREA} | 513 Home Inspections`,
    metaDescription:
      "A fast, focused inspection of the five costliest systems for rental and flip properties in Southwest Ohio. Same-day report.",
    summary:
      "The five systems that make or break a deal: roof, electrical, plumbing, HVAC and structure.",
    headline: "The five numbers that matter, without the full-inspection wait.",
    intro:
      "When you are running numbers on a rental or a flip, the cosmetic list is yours to judge. What you need from an inspector is the condition of the expensive parts. This inspection concentrates on those five systems and gets you an answer quickly.",
    what: "A targeted evaluation of roof, electrical, plumbing, HVAC and foundation/structure, designed for investors doing due diligence before an offer or during a short inspection period.",
    covers: [
      "Roof condition and remaining life",
      "Electrical panel and visible wiring",
      "Plumbing supply and drain systems",
      "HVAC equipment age and condition",
      "Foundation and structural integrity",
    ],
    benefits: [
      "Shorter appointment, lower cost than a full inspection",
      "Rehab budgets built on real conditions",
      "Same-day report",
      "Easy to upgrade to a full inspection",
    ],
    faqs: [
      {
        q: "How is this different from a full inspection?",
        a: "It skips the items that rarely change a deal and focuses on the systems with the largest repair costs.",
      },
      {
        q: "Can I switch to a full inspection?",
        a: "Yes. If a property turns into one you want to hold long term, we can schedule the complete inspection instead.",
      },
    ],
    audience: "Rental and fix-and-flip investors",
  },
  {
    slug: "radon-testing",
    name: "Radon Testing",
    shortName: "Radon",
    icon: "radon",
    seoTitle: `Radon Testing in ${AREA} | 513 Home Inspections`,
    metaDescription:
      "Licensed radon testing in Southwest Ohio with continuous electronic monitors. Ohio Radon License RT2127. Add it to any home inspection.",
    summary:
      "48-hour continuous monitoring by a licensed Ohio radon tester. License #RT2127.",
    headline: "You cannot see or smell radon. You can measure it.",
    intro:
      "Radon is a radioactive gas that rises from the soil and collects indoors, and long-term exposure is a leading cause of lung cancer. Levels vary house to house, even on the same street, so the only way to know is to test the home you are buying.",
    what: "A minimum 48-hour test using a professional continuous radon monitor placed in the lowest livable level. The EPA recommends mitigation at 4 pCi/L or above.",
    covers: [
      "Monitor placed in the lowest livable level",
      "48 hours of hour-by-hour readings",
      "Closed-house conditions per EPA protocol",
      "Tamper indicators on the monitor",
      "Note of any existing mitigation system",
      "Results explained alongside your report",
    ],
    benefits: [
      "Electronic monitor, more reliable than charcoal kits",
      "Licensed Ohio Radon Tester #RT2127",
      "Bundles with any inspection",
      "Clear guidance if the level is elevated",
    ],
    faqs: [
      {
        q: "How long does the test run?",
        a: "At least 48 hours. We set the monitor, return to collect it, and send the results.",
      },
      {
        q: "What if the level is high?",
        a: "Radon can be reduced with a mitigation system installed by a licensed mitigator. In a purchase it is usually a negotiable item.",
      },
      {
        q: "The neighbor tested low. Do I still need one?",
        a: "Yes. Radon depends on the soil and the house itself, so a neighbor's result tells you very little about yours.",
      },
    ],
    audience: "Every buyer in Ohio",
  },
  {
    slug: "11-month-warranty",
    name: "11-Month Warranty Inspection",
    shortName: "11-Month Warranty",
    icon: "calendar",
    seoTitle: `11-Month Builder Warranty Inspection | ${AREA} | 513 Home Inspections`,
    metaDescription:
      "Get your new home inspected before the one-year builder warranty ends. Documented defect list for your builder, same-day report.",
    summary:
      "A documented punch list for your builder before the one-year warranty runs out.",
    headline: "Make the builder's warranty work for you while it still can.",
    intro:
      "A new house settles and shows its flaws during the first year. Most builder warranties cover that period, but only for items you report in time. Book in month ten or eleven and you will have a documented list to submit before the deadline.",
    what: "A full inspection of a home that is approaching the end of its first-year builder warranty, with findings written so they can be sent straight to the builder.",
    covers: [
      "Settlement cracks and drywall movement",
      "Roof, flashing and attic",
      "Grading and drainage changes",
      "HVAC performance",
      "Plumbing leaks and fixtures",
      "Electrical outlets and panel",
      "Doors and windows that bind or leak",
      "Exterior caulking and trim",
    ],
    benefits: [
      "Repairs paid for by the builder, not you",
      "Photo documentation of each item",
      "Independent, third-party findings",
      "A baseline for your own maintenance",
    ],
    faqs: [
      {
        q: "When should I schedule?",
        a: "Around month ten, which leaves time to submit the list and follow up before the warranty ends.",
      },
      {
        q: "My house seems fine. Is it worth it?",
        a: "Most first-year issues are in places owners do not look, like the attic, roof and crawl space.",
      },
    ],
    audience: "New-construction homeowners",
  },
  {
    slug: "sewer-scope",
    name: "Sewer Scope Inspections",
    shortName: "Sewer Scope",
    icon: "scope",
    seoTitle: `Sewer Scope Inspection in ${AREA} | 513 Home Inspections`,
    metaDescription:
      "Sewer camera inspections in Southwest Ohio. Video of the main line from house to street: roots, cracks, bellies and blockages.",
    summary:
      "A camera run through the main line to catch roots, cracks and bellies before closing.",
    headline: "The most expensive pipe in the house is the one nobody looks at.",
    intro:
      "A standard inspection cannot see the buried line between the house and the street. Replacing it is one of the largest repair bills a homeowner can face, and older clay and cast-iron lines across Cincinnati and Dayton are well into the age where they fail.",
    what: "A waterproof camera is fed through the main cleanout to the city connection. You receive the video along with written findings.",
    covers: [
      "Main line from house to street",
      "Root intrusion",
      "Cracks, breaks and collapsed sections",
      "Bellied or sagging pipe",
      "Grease buildup and blockages",
      "Pipe material and condition",
      "Offset and separated joints",
      "Connection at the city main",
    ],
    benefits: [
      "Video evidence to support a repair request",
      "Adds about 30 to 45 minutes to the appointment",
      "Bundles with any inspection",
      "Strongly advised for homes 20+ years old",
    ],
    faqs: [
      {
        q: "Is it worth doing on a newer home?",
        a: "Less critical, though still useful. Roots do not check the build date, and construction debris sometimes ends up in new lines.",
      },
      {
        q: "What if the camera finds damage?",
        a: "The video and report give you documentation to request a repair, a replacement or a credit from the seller.",
      },
    ],
    audience: "Buyers of homes 20+ years old",
  },
  {
    slug: "mold-testing",
    name: "Mold Testing",
    shortName: "Mold",
    icon: "flask",
    seoTitle: `Mold Testing in ${AREA} | 513 Home Inspections`,
    metaDescription:
      "Professional mold sampling and lab analysis in Southwest Ohio. Find out what is in the air and where the moisture is coming from.",
    summary:
      "Air and surface sampling with lab analysis when moisture or a musty smell raises questions.",
    headline: "Replace the worry with a lab result.",
    intro:
      "Mold needs moisture, so a mold question is really a water question. When there is staining, a musty smell or a history of leaks, sampling tells you what is present and in what concentration, and the inspection tells you why.",
    what: "Air and/or surface samples collected on site and analyzed by an accredited laboratory, reported alongside the moisture conditions observed in the home.",
    covers: [
      "Indoor air samples with an outdoor baseline",
      "Surface samples from visible growth",
      "Moisture meter readings",
      "Basement, crawl space and attic conditions",
      "Likely moisture sources",
      "Lab report with species and counts",
    ],
    benefits: [
      "Results from an accredited lab",
      "Moisture source identified, not just the symptom",
      "Useful for buyers, sellers and current owners",
      "Bundles with any inspection",
    ],
    faqs: [
      {
        q: "When does testing make sense?",
        a: "When you see staining or growth, smell mustiness, know of past water damage, or someone in the household is sensitive to mold.",
      },
      {
        q: "How long do results take?",
        a: "Samples go to the lab after the visit. Turnaround is typically a few business days.",
      },
    ],
    audience: "Buyers, sellers and homeowners",
  },
  {
    slug: "pool-spa",
    name: "Pool & Spa Inspections",
    shortName: "Pool & Spa",
    icon: "waves",
    seoTitle: `Pool & Spa Inspection in ${AREA} | 513 Home Inspections`,
    metaDescription:
      "Pool and spa inspections in Southwest Ohio covering equipment, structure and safety features. Add to any home inspection.",
    summary:
      "Equipment, structure and safety features checked so the pool is a perk and not a project.",
    headline: "A pool should come with the house, not with surprises.",
    intro:
      "Pumps, heaters, liners and safety barriers add up quickly. A pool and spa inspection reviews the visible structure, the equipment pad and the safety features so you know what you are taking on.",
    what: "A visual and operational review of accessible pool and spa components, performed as an add-on to a home inspection.",
    covers: [
      "Shell, liner and coping",
      "Decking and drainage",
      "Pump, filter and heater operation",
      "Visible plumbing and valves",
      "Electrical bonding and GFCI protection",
      "Fencing, gates and safety barriers",
      "Ladders, rails and diving equipment",
      "Spa jets, controls and cover",
    ],
    benefits: [
      "Equipment condition before you inherit it",
      "Safety barriers checked",
      "One appointment with your home inspection",
      "Photos of each concern",
    ],
    faqs: [
      {
        q: "Can you inspect a pool that is closed for winter?",
        a: "A closed pool limits what can be operated. We will tell you what could and could not be evaluated so you can decide how to proceed.",
      },
    ],
    audience: "Buyers of homes with a pool or spa",
  },
  {
    slug: "pre-listing",
    name: "Pre-Listing Inspection",
    shortName: "Pre-Listing",
    icon: "clipboard",
    seoTitle: `Pre-Listing Home Inspection | ${AREA} | 513 Home Inspections`,
    metaDescription:
      "Pre-listing home inspections for Southwest Ohio sellers. Know your home's condition first, fix what matters and avoid renegotiation.",
    summary:
      "Know what a buyer's inspector will find, and decide what to fix on your own schedule.",
    headline: "Go to market already knowing what the buyer will find.",
    intro:
      "Deals wobble when an inspection surprises everyone. Inspecting before you list lets you repair on your own schedule, price with confidence and hand buyers a report that shows you have nothing to hide.",
    what: "A full home inspection ordered by the seller before listing, with the same scope and report a buyer would receive.",
    covers: [
      "Every system in a full residential inspection",
      "Safety items buyers' inspectors flag most often",
      "Deferred maintenance worth handling first",
      "Items you may prefer to disclose rather than repair",
    ],
    benefits: [
      "Fewer renegotiations after the buyer's inspection",
      "Time to compare repair quotes",
      "A report you can share with buyers",
      "A smoother path to closing",
    ],
    faqs: [
      {
        q: "Will buyers still do their own inspection?",
        a: "Often, yes. The difference is that theirs should confirm what you already know instead of uncovering something new.",
      },
      {
        q: "Do I have to fix everything?",
        a: "No. Many sellers repair safety and big-ticket items and disclose the rest. Your agent can advise on what pays off.",
      },
    ],
    audience: "Sellers and listing agents",
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}
