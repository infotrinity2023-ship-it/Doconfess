import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Community guidelines",
  description: "DoConfess community guidelines. Feel free to express yourself, and keep posts anonymous.",
  alternates: { canonical: absoluteUrl("/guidelines") },
  openGraph: {
    title: "Community guidelines · DoConfess",
    description: "DoConfess community guidelines. Feel free to express yourself, and keep posts anonymous.",
    url: absoluteUrl("/guidelines"),
  },
};

export default function GuidelinesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
