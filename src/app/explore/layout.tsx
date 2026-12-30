import type { Metadata } from "next";
import { SITE_DESCRIPTION, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Explore sections and categories",
  description: SITE_DESCRIPTION,
  alternates: { canonical: absoluteUrl("/explore") },
  openGraph: {
    title: "Explore · DoConfess",
    description: SITE_DESCRIPTION,
    url: absoluteUrl("/explore"),
  },
};

export default function ExploreLayout({ children }: { children: React.ReactNode }) {
  return children;
}
