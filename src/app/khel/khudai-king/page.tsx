import type { Metadata } from "next";
import { KhudaiKingLoader } from "@/components/khudai-king-loader";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Khudai King",
  description: "Gaon ki 3D khudai. Khazana dhoondo, kalesh karo, aur smash zone mein stress utaro.",
  alternates: { canonical: absoluteUrl("/khel/khudai-king") },
};

export default function KhudaiKingPage() {
  return <KhudaiKingLoader />;
}
