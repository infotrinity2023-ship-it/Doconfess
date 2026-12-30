import type { Metadata } from "next";
import { DoshiKaun } from "@/components/doshi-kaun";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Doshi Kaun",
  description: "Office ka gayab laptop, a solo detective case on DoConfess.",
  alternates: { canonical: absoluteUrl("/khel/doshi-kaun") },
};

export default function DetectivePage() {
  return <DoshiKaun />;
}
