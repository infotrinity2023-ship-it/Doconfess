"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { REACTIONS, REPORT_REASONS } from "@/lib/categories";
import { api, timeAgo } from "@/lib/client";
import { countryOf } from "@/lib/countries";
import { categoryLook } from "@/lib/look";
import type { ConfessionCard as Card } from "@/lib/types";
import { downloadShareCard } from "@/lib/share-card";
import { postShareUrl } from "@/lib/site";
import { isStickerId } from "@/lib/stickers";
import { POST_TYPE_META } from "@/lib/post-types";
import { wordCount } from "@/lib/unicode";
import { PollBlock } from "./poll-block";
import { AliasAvatar } from "./alias-avatar";
import { IntentChip } from "./intent-chip";
import { useApp } from "./providers";
import { StickerArt } from "./sticker-art";
import { SupportBanner } from "./support-banner";

const BURST = [
  { dx: "18px", dy: "-16px" },
  { dx: "-16px", dy: "-14px" },
  { dx: "20px", dy: "10px" },
  { dx: "-18px", dy: "12px" },
  { dx: "2px", dy: "-22px" },
  { dx: "-4px", dy: "20px" },
];

export function ConfessionCardView({
  card,
  onChange,
  detail,
  index = 0,
}: {
  card: Card;
  onChange?: (card: Card) => void;
  detail?: boolean;
  index?: number;
}) {
  const { t, lang } = useApp();
  const [local, setLocal] = useState(card);
  const [reportOpen, setReportOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState("");
  const [burst, setBurst] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const country = countryOf(local.countryCode);
  const look = categoryLook(local.category);
  const typeLook = POST_TYPE_META[local.postType] ?? POST_TYPE_META.confess;
  const words = wordCount(local.body);
  const minutes = Math.max(1, Math.ceil(words / 200));
  const long = !detail && (local.body.length > 220 || local.body.split("\n").length > 5 || words > 80);

  useEffect(() => {
    setLocal(card);
  }, [card]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);

  function update(next: Card) {
    setLocal(next);
    onChange?.(next);
  }

  async function react(emoji: string) {
    setBurst(emoji);
    window.setTimeout(() => setBurst(null), 550);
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
    const url = postShareUrl(local.id);
    try {
      await navigator.clipboard.writeText(url);
      setToast(t("copied"));
    } catch {
      setToast(url);
    }
  }

  async function share() {
    const url = postShareUrl(local.id);
    if (navigator.share) {
      try {
        await navigator.share({ title: local.title || "DoConfess", text: local.body.slice(0, 80), url });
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

  async function proposeCourt() {
    try {
      await api("/api/court/propose", { method: "POST", body: JSON.stringify({ confessionId: local.id }) });
      setToast("Court queue mein chala gaya");
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Could not send");
    }
  }

  async function remove() {
    await api(`/api/confessions/${local.id}`, { method: "DELETE" });
    setConfirmDelete(false);
    update({ ...local, body: "" });
    location.href = "/my";
  }

  if (!local.body) return null;

  const cardStyle = {
    "--card-from": look.from,
    "--card-to": look.to,
    "--card-glow": look.glow,
    animationDelay: `${Math.min(index, 8) * 45}ms`,
  } as CSSProperties;

  return (
    <article
      className={`confess-card stagger p-5 pl-6 ${detail ? "glow-border" : ""} ${local.postType === "unsent" ? "letter-card" : ""} ${
        local.postType === "midnight" ? "type-tile-moon" : ""
      }`}
      style={{ ...cardStyle, boxShadow: `0 12px 30px ${typeLook.glow}` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <AliasAvatar alias={local.alias} size={detail ? 44 : 36} />
          <div className="min-w-0">
            <p className="truncate text-xs text-fuchsia-100/90">{local.alias}</p>
            <p className="text-[11px] text-[var(--muted)]">{timeAgo(local.createdAt, lang)}</p>
          </div>
        </div>
        {local.pinned && <span className="chip-on rounded-full px-2 py-1 text-xs">{t("pinned")}</span>}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
        <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1">
          {typeLook.icon} {t(typeLook.labelKey)}
        </span>
        {local.gossipTopic && (
          <span className="rounded-full border border-fuchsia-200/20 bg-fuchsia-400/10 px-2 py-1">
            {local.gossipTopic === "workplace"
              ? t("topicWorkplace")
              : local.gossipTopic === "relationship"
                ? t("topicRelationship")
                : local.gossipTopic === "family"
                  ? t("topicFamily")
                  : local.gossipTopic === "relatives"
                    ? t("topicRelatives")
                    : local.gossipTopic === "friends"
                      ? t("topicFriends")
                      : t("topicCollege")}
          </span>
        )}
        <IntentChip intent={local.intent} />
        {local.category && (
          <span className={`rounded-full border px-2 py-1 ${look.chip}`}>
            {look.emoji} {local.category}
          </span>
        )}
        {country && (
          <span className="chip rounded-full px-2 py-1">
            {country.flag} {country.name}
          </span>
        )}
        {local.hidden && (
          <span className="rounded-full bg-amber-400/15 px-2 py-1 text-amber-100">
            {local.pendingReview ? t("pendingReview") : t("underReview")}
          </span>
        )}
        {detail && (
          <span className="rounded-full bg-white/5 px-2 py-1">
            {minutes} {t("minRead")}
          </span>
        )}
      </div>
      <Link href={`/c/${local.id}`} className="mt-3 block">
        {local.postType === "unsent" ? (
          <p className="letter-dear">Dear ...</p>
        ) : (
          <span className="quote-mark block" aria-hidden>
            “
          </span>
        )}
        {local.title && (
          <h2 className={`font-serif leading-8 ${detail ? "text-4xl" : "text-2xl"}`}>{local.title}</h2>
        )}
        <p
          className={`whitespace-pre-wrap ${local.title ? "mt-2" : ""} ${
            detail ? (words > 180 ? "longform" : "font-serif text-2xl leading-9") : "text-[17px] leading-8"
          } ${long && !expanded ? "clamp-fade" : ""}`}
        >
          {local.body}
        </p>
      </Link>
      {long && (
        <button className="tap mt-1 text-sm text-fuchsia-200" onClick={() => setExpanded((v) => !v)}>
          {expanded ? t("readLess") : t("readMore")}
        </button>
      )}
      {isStickerId(local.stickerId) && (
        <div className="mt-3 flex justify-center">
          <StickerArt id={local.stickerId} size={detail ? 148 : 112} />
        </div>
      )}
      {local.needsSupport && <SupportBanner />}
      <PollBlock card={local} onChange={update} />
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {REACTIONS.map((emoji) => {
          const like = emoji === "❤️";
          const count = local.reactions[emoji] ?? 0;
          return (
            <button
              key={emoji}
              onClick={() => react(emoji)}
              aria-label={like ? `${t("like")} ${count}` : emoji === "☕" ? `${t("spill")} ${count}` : `${emoji} ${count}`}
              className={`reaction-pill tap ${like ? "like-btn" : ""} ${burst === emoji ? "bounce" : ""} ${
                local.myReaction === emoji ? "chip-on" : "chip"
              }`}
            >
              {emoji}{" "}
              <span key={count} className="count-pop">
                {count}
              </span>
              {burst === emoji && (
                <span className="burst">
                  {BURST.map((dot, i) => (
                    <i key={i} style={{ "--dx": dot.dx, "--dy": dot.dy } as CSSProperties} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
        <Link href={`/c/${local.id}#comments`} className="comment-btn tap">
          💬 {t("comments")} · {local.commentCount}
        </Link>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <button className="chip tap rounded-full px-3" onClick={share}>
          {t("share")}
        </button>
        <button className="chip tap rounded-full px-3" onClick={() => downloadShareCard(local)}>
          {t("shareImage")}
        </button>
        <button className="chip tap rounded-full px-3" onClick={copyLink}>
          {t("copyLink")}
        </button>
        <button className="chip tap rounded-full px-3" onClick={() => setReportOpen((v) => !v)}>
          {t("report")}
        </button>
        {local.postType === "gossip" && (
          <button className="chip tap rounded-full px-3" onClick={proposeCourt}>
            Court mein le jao
          </button>
        )}
        {local.isMine && (
          <button className="chip tap rounded-full px-3" onClick={() => setConfirmDelete(true)}>
            {t("delete")}
          </button>
        )}
      </div>
      {reportOpen && (
        <div className="mt-3 rounded-2xl border border-white/10 p-3">
          <p className="text-sm">{t("reportTitle")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {REPORT_REASONS.map((reason) => (
              <button key={reason} className="chip tap rounded-full px-3 text-xs" onClick={() => report(reason)}>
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
            <button className="gradient-btn tap rounded-full px-3" onClick={remove}>
              {t("confirm")}
            </button>
            <button className="chip tap rounded-full px-3" onClick={() => setConfirmDelete(false)}>
              {t("cancel")}
            </button>
          </div>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </article>
  );
}
