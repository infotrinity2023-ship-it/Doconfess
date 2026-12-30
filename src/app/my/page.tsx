"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AliasAvatar } from "@/components/alias-avatar";
import { ConfessionCardView } from "@/components/confession-card";
import { EmptyState } from "@/components/empty-state";
import { useApp } from "@/components/providers";
import { StickerArt } from "@/components/sticker-art";
import { api } from "@/lib/client";
import { isStickerId } from "@/lib/stickers";
import type { CommentItem, ConfessionCard } from "@/lib/types";

export default function MyPage() {
  const { t } = useApp();
  const [alias, setAlias] = useState("");
  const [confessions, setConfessions] = useState<ConfessionCard[]>([]);
  const [comments, setComments] = useState<Array<CommentItem & { confessionBody: string }>>([]);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [juror, setJuror] = useState<{ rank: string; xp: number; streak: number } | null>(null);

  async function load() {
    const data = await api<{
      alias: string;
      confessions: ConfessionCard[];
      comments: Array<CommentItem & { confessionBody: string }>;
    }>("/api/me");
    setAlias(data.alias);
    setConfessions(data.confessions);
    setComments(data.comments);
    setLoaded(true);
  }

  useEffect(() => {
    load().catch(() => setLoaded(true));
    api<{ me: { rank: string; xp: number; streak: number } }>("/api/court/leaderboard")
      .then((data) => setJuror(data.me))
      .catch(() => undefined);
  }, []);

  async function deleteComment(id: string) {
    await api(`/api/comments/${id}`, { method: "DELETE" });
    setConfirmId(null);
    await load();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-serif text-4xl">{t("my")}</h1>
      {alias && (
        <div className="mt-3 flex items-center gap-3">
          <AliasAvatar alias={alias} size={44} />
          <p className="text-sm text-fuchsia-200">{alias}</p>
        </div>
      )}
      {juror && (
        <p className="mt-2 text-sm">
          {juror.rank} · {juror.xp} XP · streak {juror.streak}
        </p>
      )}
      <h2 className="mt-6 text-lg">{t("myConfessions")}</h2>
      <div className="mt-3 space-y-4">
        {!loaded && <div className="skeleton" />}
        {confessions.map((card, index) => (
          <ConfessionCardView key={card.id} card={card} index={index} />
        ))}
        {loaded && confessions.length === 0 && <EmptyState title={t("emptyMyTitle")} body={t("emptyMyBody")} />}
      </div>
      <h2 className="mt-8 text-lg">{t("myComments")}</h2>
      <div className="mt-3 space-y-3">
        {comments.map((comment) => (
          <div key={comment.id} className="glass rounded-3xl p-4">
            {comment.body && <p className="text-sm leading-6">{comment.body}</p>}
            {isStickerId(comment.stickerId) && <StickerArt id={comment.stickerId} size={72} />}
            <Link href={`/c/${comment.confessionId}`} className="mt-2 block text-xs text-[var(--muted)]">
              {comment.confessionBody.slice(0, 80)}
            </Link>
            {confirmId === comment.id ? (
              <div className="mt-2 text-sm">
                <p>{t("confirmDelete")}</p>
                <div className="mt-2 flex gap-2">
                  <button className="gradient-btn tap rounded-full px-3" onClick={() => deleteComment(comment.id)}>
                    {t("confirm")}
                  </button>
                  <button className="chip tap rounded-full px-3" onClick={() => setConfirmId(null)}>
                    {t("cancel")}
                  </button>
                </div>
              </div>
            ) : (
              <button className="chip tap mt-2 rounded-full px-3 text-xs" onClick={() => setConfirmId(comment.id)}>
                {t("delete")}
              </button>
            )}
          </div>
        ))}
        {loaded && comments.length === 0 && <p className="text-sm text-[var(--muted)]">{t("emptyMyBody")}</p>}
      </div>
    </div>
  );
}
