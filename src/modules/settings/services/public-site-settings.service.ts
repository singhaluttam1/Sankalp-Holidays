import { connectToDatabase } from "../../../lib/db/mongoose";
import { getCompanyDisplayName } from "../../../config/site-content";
import { SiteSettingsModel } from "../models/site-settings.model";

export type PublicSiteSettings = {
  companyName?: string;
  logo?: { url?: string; altText?: string };
  description?: string;
  phones?: string[];
  emails?: string[];
  officeAddress?: string;
  socialLinks?: Array<{ platform: string; url: string }>;
  footerContent?: string;
};

export async function getPublicSiteSettings(): Promise<PublicSiteSettings | null> {
  await connectToDatabase();
  const settings = await SiteSettingsModel.findOne({ key: "primary" }).select("companyName logo.url logo.altText description phones emails officeAddress socialLinks footerContent").lean().exec();
  return settings ? {
    companyName: getCompanyDisplayName(settings.companyName), logo: { url: settings.logo?.url, altText: settings.logo?.altText ? getCompanyDisplayName(settings.logo.altText) : undefined }, description: settings.description, phones: settings.phones,
    emails: settings.emails, officeAddress: settings.officeAddress, socialLinks: settings.socialLinks, footerContent: settings.footerContent,
  } : null;
}
