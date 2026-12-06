export type TourCategory = {
  id: string;
  label: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  href: string;
};

/** Current destination order shown as featured on the business website. */
export const featuredDestinationSlugs = [
  "kashmir",
  "himachal-pradesh",
  "uttarakhand",
  "thailand",
  "bali",
  "dubai",
] as const;

/** Approved published package order shown in the homepage hero carousel. */
export const homepageCarouselPackageSlugs = [
  "kashmir-valley-escape",
  "goa-beach-break",
  "bali-island-discovery",
  "ladakh-tour-package",
  "meghalaya-scenic-road-trip",
  "vietnam-essentials",
  "dubai-city-desert",
] as const;

export const tourCategories: TourCategory[] = [
  {
    id: "category-domestic",
    label: "Across India",
    title: "Domestic tours",
    description:
      "Explore journeys across North, South, East, West and North East India.",
    image: "/images/himachal.webp",
    imageAlt: "Mountain landscape in Himachal Pradesh",
    href: "/domestic-tours",
  },
  {
    id: "category-international",
    label: "Beyond India",
    title: "International journeys",
    description:
      "Discover trips across Asia, Europe, the Middle East, Africa and island destinations.",
    image: "/images/bali.webp",
    imageAlt: "Coastal landscape in Bali",
    href: "/international-tours",
  },
  {
    id: "category-pilgrimage",
    label: "Meaningful routes",
    title: "Pilgrimage tours",
    description:
      "Explore 12 Jyotirlinga, Char Dham, Kailash Mansarovar and other religious tours.",
    image: "/images/char-dham-yatra.webp",
    imageAlt: "Kedarnath temple in the Himalayas",
    href: "/pilgrimage-tours",
  },
  {
    id: "category-north-east",
    label: "Nature and culture",
    title: "North East India",
    description:
      "Plan a journey through Assam, Meghalaya, Sikkim and the wider North East.",
    image: "/images/meghalaya.webp",
    imageAlt: "A waterfall in Meghalaya",
    href: "/north-east-tours",
  },
  {
    id: "category-group",
    label: "Travel together",
    title: "Group tours",
    description:
      "Talk with the team about travel plans for your group and preferred dates.",
    image: "/images/pattaya.webp",
    imageAlt: "Pattaya coastline in Thailand",
    href: "/group-tours",
  },
];

export const galleryImages = [
  {
    src: "/images/agra.webp",
    alt: "The Taj Mahal in Agra",
    label: "Agra, India",
  },
  {
    src: "/images/bali.webp",
    alt: "Coastal scenery in Bali",
    label: "Bali, Indonesia",
  },
  {
    src: "/images/char-dham-yatra.webp",
    alt: "Kedarnath temple beneath Himalayan peaks",
    label: "Kedarnath, India",
  },
  {
    src: "/images/meghalaya.webp",
    alt: "A waterfall in Meghalaya",
    label: "Meghalaya, India",
  },
];
