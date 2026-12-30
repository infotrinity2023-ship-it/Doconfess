import type { Metadata } from "next";
import { FrontPage } from "@/components/front-page";
import { SITE_DESCRIPTION, SITE_TITLE, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: absoluteUrl("/"),
    siteName: "DoConfess",
    type: "website",
    images: [{ url: absoluteUrl("/og.jpg"), width: 1200, height: 630, alt: "DoConfess" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [absoluteUrl("/og.jpg")],
  },
};

export default function FeedPage() {
  return <FrontPage />;
}
