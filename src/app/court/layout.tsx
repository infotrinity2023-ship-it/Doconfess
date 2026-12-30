import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kalesh Court",
  description: "Fictional kalesh cases on DoConfess. Feel free to express yourself. Entertainment only.",
  alternates: { canonical: absoluteUrl("/court") },
};

export default function CourtLayout({ children }: { children: React.ReactNode }) {
  return children;
}
