export type TourCategory = {
  id: string;
  label: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  href: string;
};

export type DestinationCard = {
  name: string;
  region: string;
  description: string;
  image: string;
  imageAlt: string;
};

export type FeaturedPackage = {
  title: string;
  destination: string;
  duration: string;
  image: string;
  imageAlt: string;
};

// Initial homepage content is taken from Sankalp Holidays' current public site.
// It will move to the published-content services as those modules are implemented.
export const tourCategories: TourCategory[] = [
  {
    id: "category-domestic",
    label: "Across India",
    title: "Domestic tours",
    description:
      "Explore journeys across North, South, East, West and North East India.",
    image: "/images/himachal.webp",
    imageAlt: "Mountain landscape in Himachal Pradesh",
    href: "/#destinations",
  },
  {
    id: "category-international",
    label: "Beyond India",
    title: "International journeys",
    description:
      "Discover trips across Asia, Europe, the Middle East, Africa and island destinations.",
    image: "/images/bali.webp",
    imageAlt: "Coastal landscape in Bali",
    href: "/#destinations",
  },
  {
    id: "category-pilgrimage",
    label: "Meaningful routes",
    title: "Pilgrimage tours",
    description:
      "Explore 12 Jyotirlinga, Char Dham, Kailash Mansarovar and other religious tours.",
    image: "/images/char-dham-yatra.webp",
    imageAlt: "Kedarnath temple in the Himalayas",
    href: "/#pilgrimage",
  },
  {
    id: "category-north-east",
    label: "Nature and culture",
    title: "North East India",
    description:
      "Plan a journey through Assam, Meghalaya, Sikkim and the wider North East.",
    image: "/images/meghalaya.webp",
    imageAlt: "A living root bridge in Meghalaya",
    href: "/#north-east",
  },
  {
    id: "category-group",
    label: "Travel together",
    title: "Group tours",
    description:
      "Talk with the team about travel plans for your group and preferred dates.",
    image: "/images/pattaya.webp",
    imageAlt: "Pattaya coastline in Thailand",
    href: "/#contact",
  },
];

export const destinations: DestinationCard[] = [
  {
    name: "Kashmir",
    region: "India",
    description: "Lakes, alpine valleys and mountain stays.",
    image: "/images/kashmir.webp",
    imageAlt: "Shikaras on Dal Lake with mountains beyond",
  },
  {
    name: "Himachal Pradesh",
    region: "India",
    description: "Hill towns, mountain drives and time outdoors.",
    image: "/images/himachal.webp",
    imageAlt: "A mountain valley in Himachal Pradesh",
  },
  {
    name: "Uttarakhand",
    region: "India",
    description: "River towns, hill retreats and lakeside breaks.",
    image: "/images/uttarakhand.webp",
    imageAlt: "A river confluence in Uttarakhand",
  },
  {
    name: "Thailand",
    region: "International",
    description: "City breaks, coastal resorts and island excursions.",
    image: "/images/thailand.webp",
    imageAlt: "A tropical coastline in Thailand",
  },
  {
    name: "Bali",
    region: "International",
    description: "Rice terraces, coastal sunsets and villa stays.",
    image: "/images/bali.webp",
    imageAlt: "A green tropical landscape in Bali",
  },
  {
    name: "Dubai",
    region: "International",
    description: "Skyline views, waterfront stays and desert evenings.",
    image: "/images/dubai.webp",
    imageAlt: "Dubai skyline and coastline",
  },
];

export const featuredPackages: FeaturedPackage[] = [
  {
    title: "Splendid Pattaya and Bangkok (Air Inclusive)",
    destination: "Thailand",
    duration: "4 nights / 5 days",
    image: "/images/pattaya.webp",
    imageAlt: "Pattaya coastline",
  },
  {
    title: "Dubai Monsoon Special with Bollywood Park",
    destination: "Dubai",
    duration: "4 nights / 5 days",
    image: "/images/dubai.webp",
    imageAlt: "Dubai skyline",
  },
  {
    title: "Kathmandu Sightseeing",
    destination: "Nepal",
    duration: "3 nights / 4 days",
    image: "/images/nepal.webp",
    imageAlt: "A view of Kathmandu, Nepal",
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
    alt: "A living root bridge in Meghalaya",
    label: "Meghalaya, India",
  },
];
