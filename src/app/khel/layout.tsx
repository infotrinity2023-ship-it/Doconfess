import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Khel",
  description: "Aaj ke case files: Khudai King, Room 404, Doshi Kaun, aur naye solo khel on DoConfess.",
  alternates: { canonical: absoluteUrl("/khel") },
};

export default function KhelLayout({ children }: { children: React.ReactNode }) {
  return children;
}
