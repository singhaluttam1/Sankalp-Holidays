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
  googleReviewsHref:
    "https://www.google.com/search?q=sankalpholidays#lrd=0x390eeabdcc40195d:0xf246022da61c7fb9,1,,,,",
};

export const primaryNavigation: NavigationItem[] = [
  { label: "Domestic", href: "/#category-domestic" },
  { label: "International", href: "/#category-international" },
  { label: "Pilgrimage", href: "/#category-pilgrimage" },
  { label: "North East", href: "/#north-east" },
  { label: "Group tours", href: "/#category-group" },
  { label: "Traveller feedback", href: "/#traveller-feedback" },
  { label: "About", href: "/#why-sankalp" },
  { label: "Contact", href: "/#contact" },
];

export const footerNavigation: NavigationItem[] = [
  { label: "Destinations", href: "/#destinations" },
  { label: "Featured packages", href: "/#packages" },
  { label: "Tour categories", href: "/#tour-categories" },
  { label: "About Sankalp Holidays", href: "/#why-sankalp" },
  { label: "Contact Sankalp Holidays", href: "/#contact" },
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
