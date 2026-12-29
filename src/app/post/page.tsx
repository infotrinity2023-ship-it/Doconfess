"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Confetti } from "@/components/confetti";
import { PostForm } from "@/components/post-form";
import { useApp } from "@/components/providers";
import type { ConfessionCard } from "@/lib/types";

export default function PostPage() {
  const { t } = useApp();
  const router = useRouter();
  const [celebrate, setCelebrate] = useState(false);

  function posted(card: ConfessionCard) {
    setCelebrate(true);
    window.setTimeout(() => router.push(`/c/${card.id}`), 900);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Confetti show={celebrate} />
      <h1 className="font-serif text-4xl">{t("writeConfession")}</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">{t("filterHint")}</p>
      <p className="mt-1 text-sm text-fuchsia-100/90">{t("postingRules")}</p>
      <div className="glass mt-5 rounded-[28px] p-5">
        <PostForm onPosted={posted} />
      </div>
    </div>
  );
}
