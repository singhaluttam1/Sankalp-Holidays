import type { PackageCategory } from "@/modules/packages/types/package";
import type { DestinationCategory } from "@/modules/destinations/types/destination";

export type CatalogCategoryPage = {
  category: PackageCategory;
  title: string;
  eyebrow: string;
  description: string;
  image: string;
  imageAlt: string;
  destinationCategory?: DestinationCategory;
};

export const catalogCategoryPages: Record<PackageCategory, CatalogCategoryPage> = {
  domestic: {
    category: "domestic",
    title: "From misty Himalayan ridges to sunlit Malabar shores.",
    eyebrow: "Domestic Escapes",
    description:
      "Explore a collection of journeys across India’s mountains, heritage cities and southern coast. Ask the team to confirm current dates, inclusions and rates.",
    image: "/images/himachal.webp",
    imageAlt: "Mountain landscape in Himachal Pradesh",
    destinationCategory: "domestic",
  },
  international: {
    category: "international",
    title: "Find a journey beyond India.",
    eyebrow: "International journeys",
    description:
      "Explore published international packages and destinations. Travel dates, inclusions and current pricing are confirmed with the Sankalp Holidays team.",
    image: "/images/thailand.webp",
    imageAlt: "Coastline in Thailand",
    destinationCategory: "international",
  },
  pilgrimage: {
    category: "pilgrimage",
    title: "Journeys of faith, planned with care.",
    eyebrow: "Pilgrimage journeys",
    description:
      "Explore published pilgrimage packages, including religious journeys listed by Sankalp Holidays. Confirm route details, operating dates and arrangements with the team.",
    image: "/images/char-dham-yatra.webp",
    imageAlt: "Temple beneath the Himalayan peaks",
  },
  north_east: {
    category: "north_east",
    title: "Take the scenic route through the North East.",
    eyebrow: "North East India",
    description:
      "Browse published journeys for the North East. The package pages show the details currently approved for publication.",
    image: "/images/meghalaya.webp",
    imageAlt: "A waterfall in Meghalaya",
  },
  group: {
    category: "group",
    title: "Travel together, your way.",
    eyebrow: "Group journeys",
    description:
      "Explore group packages published by Sankalp Holidays, or speak with the team about a trip for your group and preferred dates.",
    image: "/images/pattaya.webp",
    imageAlt: "Coastline near Pattaya",
  },
};
