import type { Metadata } from "next";
import { ConfessionDetail } from "@/components/confession-detail";
import { getConfession } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const card = await getConfession(id, null).catch(() => null);
  const snippet = card?.body.slice(0, 140) ?? "An anonymous confession on Confess Globe.";
  return {
    title: card ? "A confession · Confess Globe" : "Confess Globe",
    description: snippet,
    openGraph: {
      title: "A confession · Confess Globe",
      description: snippet,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: "A confession · Confess Globe",
      description: snippet,
    },
  };
}

export default async function ConfessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ConfessionDetail id={id} />;
}
