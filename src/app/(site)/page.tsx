import type { Metadata } from "next";
import { HomepageSections } from "@/components/home/sections";

export const metadata: Metadata = {
  title: "Travel, made personal",
  description:
    "Explore domestic, international, pilgrimage, North East and group journeys with Sankalp Holidays. Request a quote for your travel dates.",
  openGraph: {
    title: "Sankalp Holidays | Travel, made personal",
    description:
      "Explore destinations and request a tailored travel quote with Sankalp Holidays.",
    type: "website",
  },
};

export default function HomePage() {
  return <HomepageSections />;
}
