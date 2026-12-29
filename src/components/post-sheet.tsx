"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Confetti } from "./confetti";
import { PostForm } from "./post-form";
import { useApp } from "./providers";
import type { ConfessionCard } from "@/lib/types";

export function PostSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useApp();
  const router = useRouter();
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  function posted(card: ConfessionCard) {
    setCelebrate(true);
    onClose();
    window.setTimeout(() => {
      setCelebrate(false);
      router.push(`/c/${card.id}`);
    }, 900);
  }

  return (
    <>
      <Confetti show={celebrate} />
      {open && (
        <>
          <button className="sheet-backdrop" aria-label={t("close")} onClick={onClose} />
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="post-sheet-title">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 id="post-sheet-title" className="font-serif text-2xl">
                  {t("writeConfession")}
                </h2>
                <p className="mt-1 text-xs text-[var(--muted)]">{t("filterHint")}</p>
                <p className="mt-1 text-xs text-fuchsia-100/90">{t("postingRules")}</p>
              </div>
              <button className="chip tap rounded-full px-3 text-sm" onClick={onClose}>
                {t("close")}
              </button>
            </div>
            <PostForm onPosted={posted} />
          </div>
        </>
      )}
    </>
  );
}
