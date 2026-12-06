export type NavigationItem = {
  label: string;
  href: string;
};

export const company = {
  name: "Sankalp Holidays",
  phone: "+91 7017675047",
  phoneHref: "tel:+917017675047",
  email: "sankalpholidays@gmail.com",
  emailHref: "mailto:sankalpholidays@gmail.com",
  address: "Mission Compound, Saharanpur, Uttar Pradesh 247001",
  googleReviewsHref: "https://maps.app.goo.gl/Pb26Sh7qNfRknnDk6",
};

export function getCompanyDisplayName(name?: string | null): string {
  const normalizedName = name?.trim().replace(/\s+2\.0$/i, "").trim();
  return normalizedName || company.name;
}

export const primaryNavigation: NavigationItem[] = [
  { label: "Home", href: "/" },
  { label: "Domestic Tours", href: "/domestic-tours" },
  { label: "International Tours", href: "/international-tours" },
  { label: "Pilgrimage Tours", href: "/pilgrimage-tours" },
  { label: "North East", href: "/north-east-tours" },
  { label: "Group Tours", href: "/group-tours" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export const tourNavigationGroups = [
  { id: "domestic", label: "Domestic Tours", href: "/domestic-tours", category: "domestic" },
  { id: "international", label: "International Tours", href: "/international-tours", category: "international" },
] as const;

export type TourNavigationGroup = (typeof tourNavigationGroups)[number] & {
  destinations: Array<{ name: string; slug: string }>;
};

export const footerNavigation: NavigationItem[] = [
  { label: "Destinations", href: "/destinations" },
  { label: "Featured packages", href: "/packages" },
  { label: "Travel inspiration", href: "/travel-inspiration" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Tour categories", href: "/#tour-categories" },
  { label: "About Sankalp Holidays", href: "/about" },
  { label: "Contact Sankalp Holidays", href: "/contact" },
];

export const socialLinks: NavigationItem[] = [
  { label: "Instagram", href: "https://www.instagram.com/sankalpholidays/" },
  {
    label: "Facebook",
    href: "https://www.facebook.com/pankaj.goel.562329",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/pankaj-goyal-9b758b75/",
  },
  { label: "YouTube", href: "https://www.youtube.com/@sankalpholidaysre" },
];
