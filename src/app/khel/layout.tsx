import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Khel",
  description: "Room 404 escape room and Doshi Kaun detective case on DoConfess.",
  alternates: { canonical: absoluteUrl("/khel") },
};

export default function KhelLayout({ children }: { children: React.ReactNode }) {
  return children;
}
