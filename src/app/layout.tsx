import type { Metadata } from "next";
import { EB_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const displayFont = EB_Garamond({
  subsets: ["latin"],
  variable: "--font-eb-garamond",
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sankalpholidays.com"),
  title: {
    default: "Sankalp Holidays",
    template: "%s | Sankalp Holidays",
  },
  description:
    "Explore destinations and plan domestic, international and pilgrimage journeys with Sankalp Holidays.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html className={`${displayFont.variable} ${sansFont.variable}`} lang="en">
      <body>{children}</body>
    </html>
  );
}
