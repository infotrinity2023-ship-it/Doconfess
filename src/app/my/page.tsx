"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ConfessionCardView } from "@/components/confession-card";
import { useApp } from "@/components/providers";
import { api } from "@/lib/client";
import type { CommentItem, ConfessionCard } from "@/lib/types";

export default function MyPage() {
  const { t } = useApp();
  const [alias, setAlias] = useState("");
  const [confessions, setConfessions] = useState<ConfessionCard[]>([]);
  const [comments, setComments] = useState<Array<CommentItem & { confessionBody: string }>>([]);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  async function load() {
    const data = await api<{
      alias: string;
      confessions: ConfessionCard[];
      comments: Array<CommentItem & { confessionBody: string }>;
    }>("/api/me");
    setAlias(data.alias);
    setConfessions(data.confessions);
    setComments(data.comments);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function deleteComment(id: string) {
    await api(`/api/comments/${id}`, { method: "DELETE" });
    setConfirmId(null);
    await load();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-semibold">{t("my")}</h1>
      <p className="mt-1 text-sm text-fuchsia-200">{alias}</p>
      <h2 className="mt-6 text-lg">{t("myConfessions")}</h2>
      <div className="mt-3 space-y-4">
        {confessions.map((card) => (
          <ConfessionCardView key={card.id} card={card} />
        ))}
        {confessions.length === 0 && <p className="text-sm text-[var(--muted)]">{t("empty")}</p>}
      </div>
      <h2 className="mt-8 text-lg">{t("myComments")}</h2>
      <div className="mt-3 space-y-3">
        {comments.map((comment) => (
          <div key={comment.id} className="glass rounded-3xl p-4">
            <p className="text-sm">{comment.body}</p>
            <Link href={`/c/${comment.confessionId}`} className="mt-2 block text-xs text-[var(--muted)]">
              {comment.confessionBody.slice(0, 80)}
            </Link>
            {confirmId === comment.id ? (
              <div className="mt-2 text-sm">
                <p>{t("confirmDelete")}</p>
                <div className="mt-2 flex gap-2">
                  <button className="gradient-btn rounded-full px-3 py-1" onClick={() => deleteComment(comment.id)}>
                    {t("confirm")}
                  </button>
                  <button className="chip rounded-full px-3 py-1" onClick={() => setConfirmId(null)}>
                    {t("cancel")}
                  </button>
                </div>
              </div>
            ) : (
              <button className="chip mt-2 rounded-full px-3 py-1 text-xs" onClick={() => setConfirmId(comment.id)}>
                {t("delete")}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
