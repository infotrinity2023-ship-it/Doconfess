import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Share a post",
  alternates: { canonical: absoluteUrl("/post") },
  robots: { index: false, follow: true },
};

export default function PostLayout({ children }: { children: React.ReactNode }) {
  return children;
}
