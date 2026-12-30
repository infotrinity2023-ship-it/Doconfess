import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfessionDetail } from "@/components/confession-detail";
import { getConfession, getPostVisibility } from "@/lib/queries";
import { absoluteUrl, postExcerpt, postShareUrl, postTitle } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const card = await getConfession(id, null).catch(() => null);
  if (!card) {
    return {
      title: "Post not found",
      robots: { index: false, follow: false },
    };
  }
  const title = postTitle(card.title, card.body);
  const description = postExcerpt(card.body);
  const url = postShareUrl(card.id);
  const image = absoluteUrl(`/c/${card.id}/opengraph-image`);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} · DoConfess`,
      description,
      url,
      type: "article",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · DoConfess`,
      description,
      images: [image],
    },
  };
}

export default async function ConfessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const visibility = await getPostVisibility(id).catch(() => "public" as const);
  if (visibility === "missing") notFound();
  return <ConfessionDetail id={id} />;
}
