import type { DestinationPublic, DestinationPublicSummary } from "@/modules/destinations/types/destination";
import type { PackagePublic, PackagePublicSummary } from "@/modules/packages/types/package";

/**
 * Stitch screen content is a local design fixture only. It must never be
 * persisted to Atlas or returned from a production request.
 */
export function isStitchDesignPreview(): boolean {
  return process.env.NODE_ENV === "development";
}

const destination = (
  id: string,
  name: string,
  slug: string,
  region: string,
  shortDescription: string,
  image: string,
  imageAltText = `${name} landscape`,
): DestinationPublicSummary => ({
  id: `stitch-${id}`,
  name,
  slug,
  category: "domestic",
  region,
  country: "India",
  shortDescription,
  images: [{ url: image, altText: imageAltText, sortOrder: 0 }],
});

export const stitchPreviewDestinations: DestinationPublicSummary[] = [
  destination("kashmir", "Kashmir", "kashmir", "North India", "The Crown of the Himalayas — shikaras, saffron valleys and snow-draped pine forests.", "/images/kashmir.webp"),
  destination("kerala", "Kerala", "kerala", "South India", "Backwaters, tea country and coastal landscapes across Kerala.", "https://upload.wikimedia.org/wikipedia/commons/3/38/A_Houseboat_in_Backwaters_of_Kerala.jpg", "A houseboat on the Kerala backwaters"),
  destination("himachal", "Himachal Pradesh", "himachal-pradesh", "North India", "Mountain journeys through Himachal Pradesh.", "/images/himachal.webp"),
  destination("rajasthan", "Rajasthan", "rajasthan", "West India", "A journey through Rajasthan’s heritage cities and palaces.", "https://upload.wikimedia.org/wikipedia/commons/2/2a/View_from_the_Hawa_Mahal.jpg", "Hawa Mahal in Jaipur, Rajasthan"),
  destination("uttarakhand", "Uttarakhand", "uttarakhand", "North India", "Mountain towns, forested landscapes and pilgrimage routes.", "/images/uttarakhand.webp"),
  destination("meghalaya", "Meghalaya", "meghalaya", "North East India", "Waterfalls, living-root bridges and green hill country.", "/images/meghalaya.webp"),
];

const packageSummary = ({
  id,
  title,
  slug,
  category,
  summary,
  days,
  nights,
  priceRupees,
  destinationSlugs,
  image,
  imageAltText,
  startLocation,
}: {
  id: string;
  title: string;
  slug: string;
  category: PackagePublicSummary["category"];
  summary: string;
  days: number;
  nights: number;
  priceRupees: number;
  destinationSlugs: string[];
  image: string;
  imageAltText?: string;
  startLocation?: string;
}): PackagePublicSummary => ({
  id: `stitch-${id}`,
  title,
  slug,
  category,
  summary,
  duration: { days, nights },
  ...(startLocation ? { startLocation } : {}),
  priceFrom: priceRupees * 100,
  currency: "INR",
  pricingNote: "Ask our team to confirm current prices, dates and inclusions.",
  images: [{ url: image, altText: imageAltText ?? `${title} landscape`, sortOrder: 0, isCover: true }],
  featured: true,
  destinations: stitchPreviewDestinations.filter((item) => destinationSlugs.includes(item.slug)),
});

const domesticPreview = [
  packageSummary({ id: "kashmir-meadow", title: "Kashmir Valley Houseboat & Meadow Escape", slug: "kashmir-valley-houseboat-meadow-escape", category: "domestic", summary: "Houseboat and meadow journey through Srinagar, Gulmarg and Pahalgam.", days: 6, nights: 5, priceRupees: 38500, destinationSlugs: ["kashmir"], image: "/images/kashmir.webp", startLocation: "Srinagar" }),
  packageSummary({ id: "rajasthan-heritage", title: "Royal Splendour of Rajasthan Heritage", slug: "royal-splendour-rajasthan-heritage", category: "domestic", summary: "A heritage route through Jaipur, Jodhpur, Udaipur and Pushkar.", days: 7, nights: 6, priceRupees: 44200, destinationSlugs: ["rajasthan"], image: "https://upload.wikimedia.org/wikipedia/commons/2/2a/View_from_the_Hawa_Mahal.jpg", imageAltText: "Hawa Mahal in Jaipur, Rajasthan", startLocation: "Jaipur" }),
  packageSummary({ id: "kerala-backwaters", title: "Enchanting Kerala Backwaters & Tea Trails", slug: "enchanting-kerala-backwaters-tea-trails", category: "domestic", summary: "A route through Kochi, Munnar, Thekkady and Alleppey.", days: 6, nights: 5, priceRupees: 36800, destinationSlugs: ["kerala"], image: "https://upload.wikimedia.org/wikipedia/commons/3/38/A_Houseboat_in_Backwaters_of_Kerala.jpg", imageAltText: "A houseboat on the Kerala backwaters", startLocation: "Kochi" }),
  packageSummary({ id: "himachal-vistas", title: "Himachal Mountain Vistas: Shimla & Manali", slug: "himachal-mountain-vistas-shimla-manali", category: "domestic", summary: "A mountain route through Shimla, Kullu and Manali.", days: 7, nights: 6, priceRupees: 32900, destinationSlugs: ["himachal-pradesh"], image: "/images/himachal.webp", startLocation: "Chandigarh" }),
  packageSummary({ id: "char-dham", title: "Spiritual Char Dham Himalayan Yatra", slug: "spiritual-char-dham-himalayan-yatra", category: "pilgrimage", summary: "A Himalayan pilgrimage route across the Char Dham circuit.", days: 10, nights: 9, priceRupees: 54500, destinationSlugs: ["uttarakhand"], image: "/images/char-dham-yatra.webp", startLocation: "Haridwar" }),
  packageSummary({ id: "meghalaya-wildlife", title: "Mystical Meghalaya & Kaziranga Wildlife", slug: "mystical-meghalaya-kaziranga-wildlife", category: "north_east", summary: "A North East route through Meghalaya and Assam.", days: 7, nights: 6, priceRupees: 41000, destinationSlugs: ["meghalaya"], image: "/images/meghalaya.webp", startLocation: "Guwahati" }),
];

export const stitchHomepagePackages: PackagePublicSummary[] = [
  packageSummary({ id: "homepage-kashmir", title: "Kashmir Valley Houseboat Escape", slug: "kashmir-valley-houseboat-escape", category: "domestic", summary: "Share your plans for Kashmir and discuss the trip details with our team.", days: 6, nights: 5, priceRupees: 28500, destinationSlugs: ["kashmir"], image: "/images/kashmir.webp", startLocation: "Srinagar" }),
  packageSummary({ id: "homepage-char-dham", title: "Spiritual Char Dham Yatra Express", slug: "spiritual-char-dham-yatra-express", category: "pilgrimage", summary: "Explore a possible Char Dham route and confirm the itinerary with our team.", days: 10, nights: 9, priceRupees: 38000, destinationSlugs: ["uttarakhand"], image: "/images/char-dham-yatra.webp", startLocation: "Haridwar" }),
  packageSummary({ id: "homepage-meghalaya", title: "Enchanting Meghalaya & Assam", slug: "enchanting-meghalaya-assam", category: "north_east", summary: "A North East journey concept through Meghalaya and Assam.", days: 7, nights: 6, priceRupees: 32000, destinationSlugs: ["meghalaya"], image: "/images/meghalaya.webp", startLocation: "Guwahati" }),
  packageSummary({ id: "homepage-rajasthan", title: "Royal Splendour of Rajasthan", slug: "royal-splendour-of-rajasthan", category: "domestic", summary: "Share your interests and discuss a Rajasthan route with our team.", days: 7, nights: 6, priceRupees: 34500, destinationSlugs: ["rajasthan"], image: "https://upload.wikimedia.org/wikipedia/commons/2/2a/View_from_the_Hawa_Mahal.jpg", imageAltText: "Hawa Mahal in Jaipur, Rajasthan", startLocation: "Jaipur" }),
];

export const stitchDestinationPackages: Record<string, PackagePublicSummary[]> = {
  kashmir: [
    stitchHomepagePackages[0],
    packageSummary({ id: "kashmir-sonmarg", title: "Glimpse of Paradise & Sonmarg Glacier", slug: "glimpse-paradise-sonmarg-glacier", category: "domestic", summary: "A Kashmir route concept via Srinagar, Sonmarg, Gulmarg and Pahalgam.", days: 7, nights: 6, priceRupees: 44200, destinationSlugs: ["kashmir"], image: "/images/kashmir.webp", startLocation: "Srinagar" }),
    packageSummary({ id: "kashmir-doodhpathri", title: "Kashmir Family Grandeur & Doodhpathri", slug: "kashmir-family-grandeur-doodhpathri", category: "domestic", summary: "A slower Kashmir route concept with Doodhpathri, Pahalgam and Gulmarg.", days: 8, nights: 7, priceRupees: 52000, destinationSlugs: ["kashmir"], image: "/images/kashmir.webp", startLocation: "Srinagar" }),
  ],
};

export const stitchKashmirDestinationDetail: DestinationPublic = {
  ...stitchPreviewDestinations[0],
  images: [
    { url: "/images/kashmir.webp", altText: "Dal Lake and snow-covered mountains in Kashmir", sortOrder: 0 },
  ],
  shortDescription: "The Crown of the Himalayas — where serene lakes meet snowcapped meadows.",
  description: "Share your plans for Kashmir and ask our team about a route that suits your travel dates.",
  attractions: [
    { name: "Dal & Nigeen Lake", description: "Ask our team about lake experiences and options for your travel dates." },
    { name: "Gulmarg", description: "Mountain experiences and cable-car operations require date-specific confirmation." },
    { name: "Pahalgam & Aru Valley", description: "Valley excursions depend on the selected route and local conditions." },
    { name: "Old Srinagar & saffron country", description: "Cultural visits are subject to the confirmed itinerary." },
  ],
  seo: { indexable: false },
};

export function getStitchPreviewDestination(slug: string) {
  const item = stitchPreviewDestinations.find((destination) => destination.slug === slug);
  if (!item) return null;
  const full = slug === "kashmir" ? stitchKashmirDestinationDetail : {
    ...item,
    description: item.shortDescription,
    attractions: [],
    seo: { indexable: false },
  };
  return {
    ...full,
    relatedDestinations: stitchPreviewDestinations.filter((destination) => destination.slug !== slug).slice(0, 3),
    packages: stitchDestinationPackages[slug] ?? [],
  };
}

export const stitchDomesticPackages = domesticPreview;

export function getAllStitchPreviewPackages(): PackagePublicSummary[] {
  const all = [
    ...stitchHomepagePackages,
    ...domesticPreview,
    ...Object.values(stitchDestinationPackages).flat(),
  ];
  return [...new Map(all.map((item) => [item.slug, item])).values()];
}

/** Full package detail fixture for the Kashmir Stitch detail screen. */
export const stitchKashmirPackageDetail: PackagePublic = {
  ...packageSummary({ id: "kashmir-alpine-detail", title: "Kashmir Valley Houseboat & Alpine Escape", slug: "kashmir-valley-houseboat-alpine-escape", category: "domestic", summary: "An unhurried passage through timeless cedar waters and Himalayan ridges.", days: 6, nights: 5, priceRupees: 38500, destinationSlugs: ["kashmir"], image: "/images/kashmir.webp", startLocation: "Srinagar" }),
  images: [
    { url: "/images/kashmir.webp", altText: "Dal Lake and snow-covered mountains in Kashmir", sortOrder: 0, isCover: true },
  ],
  description: "Share your preferred travel dates and interests with our team. We can confirm the available route options and arrangements for your trip.",
  highlights: [
    "Sunset Shikara ride on Dal Lake",
    "Heritage houseboat stay",
    "Gulmarg Gondola pass assistance",
    "Pahalgam valley visit",
    "Saffron farm and Kahwa experience",
  ],
  itinerary: [
    { dayNumber: 1, title: "Srinagar arrival", description: "Arrive in Srinagar and settle in. The design sample includes an evening Shikara ride.", places: ["Srinagar", "Dal Lake"], meals: ["Dinner"], accommodation: "Houseboat stay shown in the design sample" },
    { dayNumber: 2, title: "Gulmarg", description: "Travel to Gulmarg. Gondola operations and tickets require date-specific confirmation.", places: ["Gulmarg"], meals: ["Breakfast", "Dinner"], accommodation: "Stay to be confirmed" },
    { dayNumber: 3, title: "Gulmarg to Pahalgam", description: "Continue to Pahalgam via the route selected for the confirmed itinerary.", places: ["Pahalgam"], meals: ["Breakfast", "Dinner"], accommodation: "Stay to be confirmed" },
    { dayNumber: 4, title: "Pahalgam valley", description: "Explore the valley according to local conditions and the confirmed itinerary.", places: ["Aru Valley", "Betaab Valley", "Chandanwari"], meals: ["Breakfast", "Dinner"] },
    { dayNumber: 5, title: "Return to Srinagar", description: "Return to Srinagar and explore the places included in the final itinerary.", places: ["Srinagar"], meals: ["Breakfast", "Dinner"] },
    { dayNumber: 6, title: "Departure", description: "Depart Srinagar after the trip arrangements are confirmed.", places: ["Srinagar"], meals: ["Breakfast"] },
  ],
  inclusions: ["Package inclusions are confirmed by the team for your travel dates."],
  exclusions: ["Final inclusions, exclusions, taxes and booking terms must be confirmed with the business."],
  transportation: "Transport arrangement to be confirmed for the selected dates.",
  accommodation: "Accommodation options depend on your travel dates and confirmed itinerary.",
  departureDates: [],
  seo: { indexable: false },
  relatedPackages: stitchDestinationPackages.kashmir.filter((item) => item.slug !== "kashmir-valley-houseboat-escape"),
};

export function getStitchPreviewPackage(slug: string): PackagePublic | null {
  if (slug === stitchKashmirPackageDetail.slug) return stitchKashmirPackageDetail;
  const summary = [...stitchHomepagePackages, ...stitchDomesticPackages, ...Object.values(stitchDestinationPackages).flat()].find((item) => item.slug === slug);
  if (!summary) return null;
  return {
    ...summary,
    description: summary.summary,
    highlights: [],
    itinerary: [],
    inclusions: [],
    exclusions: [],
    departureDates: [],
    seo: { indexable: false },
    relatedPackages: [],
  };
}
