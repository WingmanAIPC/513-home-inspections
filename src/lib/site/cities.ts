// Communities listed on the current service-area page. Each one gets a page at
// /home-inspector-{slug}-oh, the same URL pattern the live site uses.
// County is filled in only where it is unambiguous — verify before launch.

type County = "Butler" | "Hamilton" | "Warren" | "Clermont" | "Clinton" | "Montgomery" | "Preble";

const byCounty: Record<County, string[]> = {
  Butler: [
    "Fairfield", "Hamilton", "West Chester", "Middletown", "Oxford", "Monroe", "Trenton", "Ross",
    "New Miami", "Millville", "Seven Mile", "Beckett Ridge", "Olde West Chester", "Wetherington",
    "Okeana", "Shandon", "Darrtown", "Somerville", "College Corner",
  ],
  Hamilton: [
    "Cincinnati", "Forest Park", "Springdale", "Greenhills", "Glendale", "Woodlawn", "Sharonville",
    "Mount Healthy", "Finneytown", "Wyoming", "North College Hill", "Lincoln Heights", "Lockland",
    "Reading", "Blue Ash", "Evendale", "Arlington Heights", "Elmwood Place", "Amberley Village",
    "Golf Manor", "St. Bernard", "Deer Park", "Montgomery", "Silverton", "Cheviot", "Norwood",
    "Madeira", "Harrison", "Indian Hill", "Fairfax", "Cleves", "Mariemont", "Addyston",
    "North Bend", "Terrace Park", "Newtown", "Kenwood", "Camp Dennison", "Monfort Heights",
    "Pleasant Run", "Pleasant Run Farm",
  ],
  Warren: [
    "Mason", "Landen", "Kings Mills", "South Lebanon", "Lebanon", "Maineville", "Franklin",
    "Carlisle", "Springboro", "Morrow", "Waynesville", "Harveysburg", "Corwin",
  ],
  Clermont: [
    "Milford", "Goshen", "Batavia", "Amelia", "Owensville", "Eastgate", "Withamsville",
    "Mount Carmel", "Day Heights", "Miamiville", "Newtonsville",
  ],
  Clinton: ["Blanchester", "Clarksville", "Midland"],
  Montgomery: ["Dayton"],
  Preble: ["Camden"],
};

const unassigned = [
  "Loveland", "Bethany", "Blue Ball", "Butlerville", "Dry Run", "Five Points", "Four Bridges",
  "Highpoint", "Hunter", "Jacksonburg", "Pisgah", "Pleasant Plain", "Red Lion",
  "Sixteen Mile Stand",
];

export type City = { name: string; slug: string; county?: County };

const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/\./g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const cities: City[] = [
  ...(Object.entries(byCounty) as [County, string[]][]).flatMap(([county, names]) =>
    names.map((name) => ({ name, slug: slugify(name), county })),
  ),
  ...unassigned.map((name) => ({ name, slug: slugify(name) })),
].sort((a, b) => a.name.localeCompare(b.name));

export const cityPath = (city: City) => `/home-inspector-${city.slug}-oh`;

/** Resolves "home-inspector-blue-ash-oh" to its city, or undefined. */
export function cityFromPathSlug(pathSlug: string) {
  const match = /^home-inspector-(.+)-oh$/.exec(pathSlug);
  return match ? cities.find((c) => c.slug === match[1]) : undefined;
}

export const featuredCities = [
  "Fairfield", "Cincinnati", "Dayton", "Hamilton", "West Chester", "Mason", "Middletown",
  "Lebanon", "Springboro", "Loveland", "Milford", "Blue Ash", "Oxford", "Monroe",
];
