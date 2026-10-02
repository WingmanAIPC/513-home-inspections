// Single source of truth for business facts. Everything here was taken from the
// live site at 513homeinspections.com — confirm with Andy & Cheryl before launch.

export const business = {
  name: "513 Home Inspections",
  legalName: "513 Home Inspections, LLC",
  url: "https://513homeinspections.com",
  tagline: "Modern inspections, old-school integrity.",
  phone: "(513) 638-6893",
  phoneHref: "tel:5136386893",
  smsHref: "sms:5136386893",
  email: "513homeinspections@gmail.com",
  city: "Fairfield",
  region: "OH",
  postalCode: "45018",
  mailing: "PO Box 18925, Fairfield, OH 45018",
  // Existing Spectora online scheduler — this is their real booking flow.
  bookingUrl: "https://app.spectora.com/home-inspectors/my-inspection-company-a0dcc2280d/schedule",
  hours: [
    { days: "Mon – Fri", time: "8:00 am – 6:00 pm" },
    { days: "Saturday", time: "9:00 am – 3:00 pm" },
  ],
  owner: "Andy Waldner",
  team: [
    {
      name: "Andy Waldner",
      role: "Owner & Lead Inspector",
      blurb:
        "On site for every inspection, roof to crawl space, and with you for the walkthrough afterward.",
    },
    {
      name: "Cheryl Waldner",
      role: "Scheduling & Client Care",
      blurb:
        "Your first call and your last follow-up: scheduling, confirmations, report delivery, and questions in between.",
    },
  ],
  licenses: [
    { label: "InterNACHI", value: "Certified Professional Inspector (CPI)" },
    { label: "Ohio Home Inspector", value: "OHI.2026000031" },
    { label: "Ohio Radon Tester", value: "RT2127" },
    { label: "Ohio Termite", value: "174447" },
    { label: "AHIT", value: "Certified Inspector" },
    { label: "Insurance", value: "General liability and E&O" },
  ],
  counties: ["Butler", "Hamilton", "Warren", "Clermont", "Montgomery", "Clinton", "Greene"],
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61566988825899",
    instagram: "https://www.instagram.com/513_homeinspections/",
    youtube: "https://www.youtube.com/@513HomeInspections",
    tiktok: "https://www.tiktok.com/@513homeinspections",
  },
} as const;

// Photos and logos are still served from the current site. To make the new
// build self-contained, copy the files into /public/media and switch BASE to
// "/media". Each key maps to one file.
const BASE = "https://513homeinspections.com/manus-storage";

export const media = {
  logo: `${BASE}/logo-513-small-transparent_9d75b4f5.webp`,
  hero: `${BASE}/IMG_2765_5dc1f689.webp`,
  andyPortrait: `${BASE}/IMG_2841_e1e7b879.webp`,
  andyPanel: `${BASE}/IMG_2984_e878ea7e.webp`,
  reportTablet: `${BASE}/IMG_2463_a1b81a79.webp`,
  internachi: `${BASE}/internachi-logo-transparent_41f3cef0.webp`,
  ahit: `${BASE}/ahit-badge-transparent_5a6da753.webp`,
} as const;
