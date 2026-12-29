"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { REACTIONS, REPORT_REASONS } from "@/lib/categories";
import { api, timeAgo } from "@/lib/client";
import { countryOf } from "@/lib/countries";
import type { ConfessionCard as Card } from "@/lib/types";
import { downloadShareCard } from "@/lib/share-card";
import { useApp } from "./providers";
import { SupportBanner } from "./support-banner";
import { IntentChip } from "./intent-chip";

export function ConfessionCardView({
  card,
  onChange,
  detail,
}: {
  card: Card;
  onChange?: (card: Card) => void;
  detail?: boolean;
}) {
  const { t, lang } = useApp();
  const [local, setLocal] = useState(card);
  const [reportOpen, setReportOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState("");
  const country = countryOf(local.countryCode);

  useEffect(() => {
    setLocal(card);
  }, [card]);

  function update(next: Card) {
    setLocal(next);
    onChange?.(next);
  }

  async function react(emoji: string) {
    const previous = local;
    const nextEmoji = local.myReaction === emoji ? null : emoji;
    const reactions = { ...local.reactions };
    if (local.myReaction) reactions[local.myReaction] = Math.max(0, (reactions[local.myReaction] ?? 1) - 1);
    if (nextEmoji) reactions[nextEmoji] = (reactions[nextEmoji] ?? 0) + 1;
    update({
      ...local,
      myReaction: nextEmoji as Card["myReaction"],
      reactions,
      reactionCount: Object.values(reactions).reduce((a, b) => a + b, 0),
    });
    try {
      const saved = await api<Card>(`/api/confessions/${local.id}/react`, {
        method: "POST",
        body: JSON.stringify({ emoji: nextEmoji }),
      });
      update(saved);
    } catch {
      update(previous);
    }
  }

  async function copyLink() {
    const url = `${location.origin}/c/${local.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setToast(t("copied"));
    } catch {
      setToast(url);
    }
  }

  async function share() {
    const url = `${location.origin}/c/${local.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: local.title || "Confess Globe", text: local.body.slice(0, 80), url });
        return;
      } catch {
        /* fall through */
      }
    }
    await copyLink();
  }

  async function report(reason: string) {
    await api("/api/reports", {
      method: "POST",
      body: JSON.stringify({ targetType: "confession", targetId: local.id, reason }),
    });
    setReportOpen(false);
    setToast(t("reported"));
  }

  async function remove() {
    await api(`/api/confessions/${local.id}`, { method: "DELETE" });
    setConfirmDelete(false);
    update({ ...local, body: "" });
    location.href = "/my";
  }

  if (!local.body) return null;

  return (
    <article className="glass fade-up rounded-[28px] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
          {local.pinned && <span className="chip-on rounded-full px-2 py-0.5">Pinned</span>}
          <IntentChip intent={local.intent} />
          {local.category && <span className="chip rounded-full px-2 py-0.5">{local.category}</span>}
          {country && (
            <span className="chip rounded-full px-2 py-0.5">
              {country.flag} {country.name}
            </span>
          )}
          {local.hidden && <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-amber-100">{t("underReview")}</span>}
        </div>
        <span className="text-xs text-[var(--muted)]">{timeAgo(local.createdAt, lang)}</span>
      </div>
      <Link href={`/c/${local.id}`} className="mt-4 block">
        {local.title && <h2 className={`font-semibold leading-7 ${detail ? "text-2xl" : "text-lg"}`}>{local.title}</h2>}
        <p className={`whitespace-pre-wrap leading-7 ${local.title ? "mt-2" : ""} ${detail ? "text-xl" : "text-[17px]"}`}>{local.body}</p>
      </Link>
      <p className="mt-3 text-xs text-fuchsia-200/80">{local.alias}</p>
      {local.needsSupport && <SupportBanner />}
      <div className="mt-4 flex flex-wrap gap-2">
        {REACTIONS.map((emoji) => (
          <button
            key={emoji}
            onClick={() => react(emoji)}
            className={`rounded-full px-2.5 py-1 text-sm ${local.myReaction === emoji ? "chip-on" : "chip"}`}
          >
            {emoji} {local.reactions[emoji] ? local.reactions[emoji] : ""}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <Link href={`/c/${local.id}`} className="chip rounded-full px-3 py-1.5">
          {t("comments")} · {local.commentCount}
        </Link>
        <button className="chip rounded-full px-3 py-1.5" onClick={share}>
          {t("share")}
        </button>
        <button className="chip rounded-full px-3 py-1.5" onClick={() => downloadShareCard(local)}>
          {t("shareImage")}
        </button>
        <button className="chip rounded-full px-3 py-1.5" onClick={copyLink}>
          {t("copyLink")}
        </button>
        <button className="chip rounded-full px-3 py-1.5" onClick={() => setReportOpen((v) => !v)}>
          {t("report")}
        </button>
        {local.isMine && (
          <button className="chip rounded-full px-3 py-1.5" onClick={() => setConfirmDelete(true)}>
            {t("delete")}
          </button>
        )}
      </div>
      {reportOpen && (
        <div className="mt-3 rounded-2xl border border-white/10 p-3">
          <p className="text-sm">{t("reportTitle")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {REPORT_REASONS.map((reason) => (
              <button key={reason} className="chip rounded-full px-3 py-1 text-xs" onClick={() => report(reason)}>
                {t(reason)}
              </button>
            ))}
          </div>
        </div>
      )}
      {confirmDelete && (
        <div className="mt-3 rounded-2xl border border-rose-300/20 bg-rose-400/10 p-3 text-sm">
          <p>{t("confirmDelete")}</p>
          <div className="mt-2 flex gap-2">
            <button className="gradient-btn rounded-full px-3 py-1.5" onClick={remove}>
              {t("confirm")}
            </button>
            <button className="chip rounded-full px-3 py-1.5" onClick={() => setConfirmDelete(false)}>
              {t("cancel")}
            </button>
          </div>
        </div>
      )}
      {toast && <p className="mt-2 text-xs text-fuchsia-200">{toast}</p>}
    </article>
  );
}
