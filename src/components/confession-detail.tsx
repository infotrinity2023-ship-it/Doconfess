"use client";

import { useCallback, useEffect, useState } from "react";
import { AliasAvatar } from "@/components/alias-avatar";
import { ConfessionCardView } from "@/components/confession-card";
import { EmptyState } from "@/components/empty-state";
import { useApp } from "@/components/providers";
import { REPORT_REASONS } from "@/lib/categories";
import { api } from "@/lib/client";
import { commentPlaceholderKey } from "@/lib/intents";
import type { CommentItem, ConfessionCard } from "@/lib/types";

export function ConfessionDetail({ id }: { id: string }) {
  const { t } = useApp();
  const [card, setCard] = useState<ConfessionCard | null>(null);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [body, setBody] = useState("");
  const [parentId, setParentId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [missing, setMissing] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const next = await api<ConfessionCard>(`/api/confessions/${id}`);
      setCard(next);
      const thread = await api<{ items: CommentItem[] }>(`/api/confessions/${id}/comments`);
      setComments(thread.items);
    } catch {
      setMissing(true);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function send() {
    setError("");
    try {
      await api(`/api/confessions/${id}/comments`, {
        method: "POST",
        body: JSON.stringify({ body, parentId }),
      });
      setBody("");
      setParentId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not comment");
    }
  }

  if (missing) {
    return <EmptyState title={t("notFound")} body={t("empty")} />;
  }
  if (!card) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="skeleton min-h-72" />
        <div className="skeleton" />
      </div>
    );
  }

  const roots = comments.filter((c) => !c.parentId);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <ConfessionCardView card={card} detail onChange={setCard} />
      <div className="glass rounded-[28px] p-5">
        <h2 className="font-serif text-2xl">
          {t("comments")} · {comments.length}
        </h2>
        {card.intent === "just_listen" && (
          <p className="mt-2 rounded-2xl border border-violet-300/20 bg-violet-400/10 px-3 py-2 text-sm text-violet-50">
            {t("listenNote")}
          </p>
        )}
        <div className="mt-4 space-y-3">
          {roots.length === 0 && <EmptyState title={t("emptyCommentsTitle")} body={t("emptyCommentsBody")} />}
          {roots.map((comment) => (
            <div key={comment.id}>
              <CommentBlock
                comment={comment}
                onReply={() => setParentId(comment.id)}
                confirmId={confirmId}
                setConfirmId={setConfirmId}
                reportId={reportId}
                setReportId={setReportId}
                onChanged={load}
              />
              <div className="ml-4 mt-2 space-y-2 border-l border-white/10 pl-3">
                {comments
                  .filter((c) => c.parentId === comment.id)
                  .map((reply) => (
                    <CommentBlock
                      key={reply.id}
                      comment={reply}
                      onReply={() => setParentId(comment.id)}
                      confirmId={confirmId}
                      setConfirmId={setConfirmId}
                      reportId={reportId}
                      setReportId={setReportId}
                      onChanged={load}
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={parentId ? t("reply") : t(commentPlaceholderKey(card.intent))}
          className="mt-4 min-h-24 w-full rounded-2xl border border-white/10 bg-white/5 p-3 outline-none"
        />
        {error && <p className="mt-2 text-sm text-rose-300">{error}</p>}
        <button className="gradient-btn tap mt-3 rounded-2xl px-4" onClick={send}>
          {t("send")}
        </button>
      </div>
    </div>
  );
}

function CommentBlock({
  comment,
  onReply,
  confirmId,
  setConfirmId,
  reportId,
  setReportId,
  onChanged,
}: {
  comment: CommentItem;
  onReply: () => void;
  confirmId: string | null;
  setConfirmId: (id: string | null) => void;
  reportId: string | null;
  setReportId: (id: string | null) => void;
  onChanged: () => Promise<void>;
}) {
  const { t } = useApp();
  return (
    <div className="comment-bubble">
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <AliasAvatar alias={comment.alias} size={28} />
        <span>{comment.alias}</span>
        {comment.isOp && <span className="chip-on op-badge rounded-full px-2 py-0.5">{t("op")}</span>}
        {comment.hidden && <span>{t("underReview")}</span>}
      </div>
      <p className="mt-2 text-sm leading-6">{comment.body}</p>
      <div className="mt-2 flex flex-wrap gap-2 text-xs">
        <button className="chip tap rounded-full px-3" onClick={onReply}>
          {t("reply")}
        </button>
        <button className="chip tap rounded-full px-3" onClick={() => setReportId(comment.id)}>
          {t("report")}
        </button>
        {comment.isMine && (
          <button className="chip tap rounded-full px-3" onClick={() => setConfirmId(comment.id)}>
            {t("delete")}
          </button>
        )}
      </div>
      {reportId === comment.id && (
        <div className="mt-2 flex flex-wrap gap-2">
          {REPORT_REASONS.map((reason) => (
            <button
              key={reason}
              className="chip tap rounded-full px-3 text-xs"
              onClick={async () => {
                await api("/api/reports", {
                  method: "POST",
                  body: JSON.stringify({ targetType: "comment", targetId: comment.id, reason }),
                });
                setReportId(null);
                await onChanged();
              }}
            >
              {t(reason)}
            </button>
          ))}
        </div>
      )}
      {confirmId === comment.id && (
        <div className="mt-2 text-sm">
          <p>{t("confirmDelete")}</p>
          <div className="mt-2 flex gap-2">
            <button
              className="gradient-btn tap rounded-full px-3"
              onClick={async () => {
                await api(`/api/comments/${comment.id}`, { method: "DELETE" });
                setConfirmId(null);
                await onChanged();
              }}
            >
              {t("confirm")}
            </button>
            <button className="chip tap rounded-full px-3" onClick={() => setConfirmId(null)}>
              {t("cancel")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
