import type { Metadata } from "next";
import { ConfessionDetail } from "@/components/confession-detail";
import { getConfession } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const card = await getConfession(id, null).catch(() => null);
  const snippet = (card?.title || card?.body || "An anonymous confession on DoConfess.").slice(0, 140);
  return {
    title: card?.title ? `${card.title} · DoConfess` : card ? "A confession · DoConfess" : "DoConfess",
    description: snippet,
    openGraph: {
      title: "A confession · DoConfess",
      description: snippet,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: "A confession · DoConfess",
      description: snippet,
    },
  };
}

export default async function ConfessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ConfessionDetail id={id} />;
}
