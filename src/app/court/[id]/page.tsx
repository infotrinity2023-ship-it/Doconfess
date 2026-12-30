import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseView } from "@/components/case-view";
import { getCase } from "@/lib/kalesh";
import { absoluteUrl, postExcerpt } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const card = await getCase(id, null).catch(() => null);
  if (!card || card.status !== "published") {
    return { title: "Case not found", robots: { index: false, follow: false } };
  }
  const url = absoluteUrl(`/court/${card.id}`);
  const image = absoluteUrl(`/court/${card.id}/opengraph-image`);
  return {
    title: card.title,
    description: postExcerpt(card.partyA),
    alternates: { canonical: url },
    openGraph: { title: `${card.title} · DoConfess`, description: postExcerpt(card.partyA), url, images: [{ url: image }] },
    twitter: { card: "summary_large_image", title: card.title, images: [image] },
  };
}

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await getCase(id, null).catch(() => null);
  if (!card) notFound();
  return <CaseView id={id} />;
}
