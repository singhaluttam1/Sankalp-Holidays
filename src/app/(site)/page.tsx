import type { Metadata } from "next";
import { HomepageSections } from "@/components/home/sections";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your Journey, Our Commitment",
  description:
    "Discover destinations and thoughtfully curated domestic, international, pilgrimage, North East and group journeys with Sankalp Holidays.",
  openGraph: {
    title: "Sankalp Holidays | Your Journey, Our Commitment",
    description:
      "Explore destinations and request a tailored travel quote with Sankalp Holidays.",
    type: "website",
  },
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ package?: string }> }) {
  const { package: packageSlug } = await searchParams;
  return <HomepageSections initialPackageSlug={packageSlug} />;
}
