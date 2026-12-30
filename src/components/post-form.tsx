"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { EmojiPicker } from "@/components/emoji-picker";
import { IntentPicker } from "@/components/intent-picker";
import { PollEditor } from "@/components/poll-editor";
import { GossipTopics, TypeTiles } from "@/components/type-tiles";
import { useApp } from "@/components/providers";
import { StickerArt } from "@/components/sticker-art";
import { StickerTray } from "@/components/sticker-tray";
import { CATEGORIES, MAX_CONFESSION_CHARS, MAX_CONFESSION_WORDS, MAX_TITLE_CHARS } from "@/lib/categories";
import { api } from "@/lib/client";
import { COUNTRIES } from "@/lib/countries";
import { insertAtCursor } from "@/lib/insert-text";
import { DEFAULT_INTENT, type Intent } from "@/lib/intents";
import {
  DEFAULT_POST_TYPE,
  MAX_POLL_OPTION_CHARS,
  MAX_POLL_QUESTION_CHARS,
  needsStrictIdentity,
  type GossipTopic,
  type PollDuration,
  type PostType,
} from "@/lib/post-types";
import { categoryLook } from "@/lib/look";
import type { StickerId } from "@/lib/stickers";
import { graphemeLength, wordCount } from "@/lib/unicode";
import type { ConfessionCard } from "@/lib/types";

export function PostForm({ onPosted }: { onPosted?: (card: ConfessionCard) => void }) {
  const { t, myCountry } = useApp();
  const router = useRouter();
  const titleRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const fullRef = useRef<HTMLTextAreaElement>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [intent, setIntent] = useState<Intent>(DEFAULT_INTENT);
  const [postType, setPostType] = useState<PostType>(DEFAULT_POST_TYPE);
  const [gossipTopic, setGossipTopic] = useState<GossipTopic | "">("");
  const [poll, setPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [pollDuration, setPollDuration] = useState<PollDuration>("none");
  const [category, setCategory] = useState("");
  const [country, setCountry] = useState("HIDDEN");
  const [stickerId, setStickerId] = useState<StickerId | null>(null);
  const [tray, setTray] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const words = wordCount(body);
  const overWords = words > MAX_CONFESSION_WORDS;
  const overChars = body.length > MAX_CONFESSION_CHARS;
  const titleLeft = MAX_TITLE_CHARS - graphemeLength(title);
  const ring = Math.min(1, words / MAX_CONFESSION_WORDS);

  useEffect(() => {
    if (myCountry) setCountry(myCountry);
  }, [myCountry]);

  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 160), 420)}px`;
  }, [body, fullscreen]);

  function insertTitle(emoji: string) {
    const el = titleRef.current;
    const { next, caret } = insertAtCursor(title, emoji, el?.selectionStart, el?.selectionEnd);
    setTitle(next);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(caret, caret);
    });
  }

  function insertBody(emoji: string) {
    const el = fullscreen ? fullRef.current : bodyRef.current;
    const { next, caret } = insertAtCursor(body, emoji, el?.selectionStart, el?.selectionEnd);
    setBody(next);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(caret, caret);
    });
  }

  const pollActive = postType === "polls" || poll;
  const cleanOptions = pollOptions.map((item) => item.trim()).filter(Boolean);
  const pollInvalid =
    pollActive &&
    (cleanOptions.length < 2 ||
      cleanOptions.length > 6 ||
      cleanOptions.some((item) => graphemeLength(item) > MAX_POLL_OPTION_CHARS) ||
      graphemeLength(pollQuestion) > MAX_POLL_QUESTION_CHARS ||
      (postType === "polls" && !pollQuestion.trim() && !body.trim()));

  function chooseType(type: PostType) {
    if (postType === "polls" && type !== "polls") setPoll(false);
    setPostType(type);
    if (type === "polls") setPoll(true);
  }

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const card = await api<ConfessionCard>("/api/confessions", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim() || null,
          body,
          intent,
          category: category || null,
          countryCode: country,
          stickerId,
          postType,
          gossipTopic: postType === "gossip" ? gossipTopic || null : null,
          poll: pollActive,
          pollQuestion: pollActive ? pollQuestion.trim() || null : null,
          pollDuration: pollActive ? pollDuration : null,
          pollOptions: pollActive ? cleanOptions : undefined,
        }),
      });
      if (onPosted) onPosted(card);
      else router.push(`/c/${card.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post");
    } finally {
      setBusy(false);
    }
  }

  const counter = (
    <div className="flex shrink-0 items-center gap-2">
      <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90" aria-hidden>
        <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
        <circle
          cx="18"
          cy="18"
          r="15"
          fill="none"
          stroke={overWords || overChars ? "#fb7185" : "#f9a8d4"}
          strokeWidth="3"
          strokeDasharray={`${ring * 94} 94`}
          strokeLinecap="round"
        />
      </svg>
      <span className={`text-xs ${overWords || overChars ? "text-rose-300" : "text-[var(--muted)]"}`}>
        {words.toLocaleString("en-US")} / {MAX_CONFESSION_WORDS.toLocaleString("en-US")} {t("wordsOf")}
      </span>
    </div>
  );

  return (
    <div>
      <p className="mb-2 text-sm text-[var(--muted)]">{t("chooseType")}</p>
      <TypeTiles value={postType} onChange={chooseType} />
      {postType === "gossip" && <GossipTopics value={gossipTopic} onChange={setGossipTopic} />}
      {needsStrictIdentity(postType) && <p className="mt-2 text-xs text-fuchsia-100/90">{t("gossipNote")}</p>}
      <div className="mt-4">
        <IntentPicker value={intent} onChange={setIntent} />
      </div>
      <div className="mt-4 flex items-start gap-2">
        <input
          ref={titleRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("titlePlaceholder")}
          className="font-serif min-h-11 w-full bg-transparent text-xl outline-none placeholder:font-sans placeholder:text-[var(--muted)]"
        />
        <EmojiPicker onPick={insertTitle} />
      </div>
      <p className={`text-right text-xs ${titleLeft < 0 ? "text-rose-300" : "text-[var(--muted)]"}`}>
        {titleLeft} {t("charsLeft")}
      </p>
      <textarea
        ref={bodyRef}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={postType === "unsent" ? "Dear ..." : postType === "polls" ? t("pollBodyHint") : t("placeholder")}
        className="mt-2 min-h-40 w-full resize-none bg-transparent text-lg leading-8 outline-none placeholder:text-[var(--muted)]"
      />
      <div className="mt-2 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <EmojiPicker onPick={insertBody} />
          <button type="button" className="chip tap rounded-full px-3 text-sm" onClick={() => setTray(true)}>
            {stickerId ? t("stickers") : t("addSticker")}
          </button>
          <button type="button" className="chip tap rounded-full px-3 text-sm" onClick={() => setFullscreen(true)}>
            {t("writeFullscreen")}
          </button>
        </div>
        <div className="flex justify-end">{counter}</div>
      </div>
      {stickerId && (
        <div className="mt-3 flex items-center gap-3">
          <StickerArt id={stickerId} size={88} />
          <button type="button" className="chip tap rounded-full px-3 text-xs" onClick={() => setStickerId(null)}>
            {t("removeSticker")}
          </button>
        </div>
      )}
      <div className="mt-4 rounded-2xl border border-white/10 p-3">
        <button
          type="button"
          className={`tap rounded-full px-3 text-sm ${pollActive ? "chip-on" : "chip"}`}
          onClick={() => {
            if (postType === "polls") return;
            setPoll((value) => !value);
          }}
        >
          {t("addPoll")}
        </button>
        <p className="mt-1 text-xs text-[var(--muted)]">{t("pollHint")}</p>
        {pollActive && (
          <PollEditor
            question={pollQuestion}
            options={pollOptions}
            duration={pollDuration}
            required={postType === "polls"}
            onQuestion={setPollQuestion}
            onOptions={setPollOptions}
            onDuration={setPollDuration}
          />
        )}
      </div>
      <p className="mt-3 text-sm text-[var(--muted)]">
        {t("category")} ({t("optional")})
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {CATEGORIES.map((item) => {
          const look = categoryLook(item);
          const on = category === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(on ? "" : item)}
              className={`tap rounded-full border px-3 text-sm ${on ? "chip-on" : look.chip}`}
            >
              {look.emoji} {item}
            </button>
          );
        })}
      </div>
      <label className="mt-4 block text-sm">
        <span className="text-[var(--muted)]">{t("country")}</span>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="mt-1 w-full rounded-2xl border border-black/20 bg-[#fff8e8] px-3 py-3 text-[#1c140c]"
        >
          <option value="HIDDEN">{t("hidden")}</option>
          {COUNTRIES.map((item) => (
            <option key={item.code} value={item.code}>
              {item.flag} {item.name}
            </option>
          ))}
        </select>
      </label>
      {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
      <button
        className="gradient-btn tap mt-5 w-full rounded-2xl py-3 font-medium"
        disabled={busy || overWords || overChars || titleLeft < 0 || pollInvalid}
        onClick={submit}
      >
        {t("publish")}
      </button>
      <p className="mt-3 text-center text-xs text-[var(--muted)]">{t("postedAnon")}</p>
      <StickerTray open={tray} value={stickerId} onPick={setStickerId} onClose={() => setTray(false)} />
      {fullscreen && (
        <div className="writer-full" role="dialog" aria-modal="true" aria-label={t("writeFullscreen")}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm text-[var(--muted)]">{t("writeConfession")}</p>
            <button type="button" className="chip tap rounded-full px-3 text-sm" onClick={() => setFullscreen(false)}>
              {t("exitFullscreen")}
            </button>
          </div>
          <textarea
            ref={fullRef}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={postType === "unsent" ? "Dear ..." : postType === "polls" ? t("pollBodyHint") : t("placeholder")}
            className="w-full bg-transparent text-lg leading-8 outline-none placeholder:text-[var(--muted)]"
            autoFocus
          />
          <div className="mt-3 flex items-center justify-between gap-2">
            <EmojiPicker onPick={insertBody} />
            {counter}
          </div>
        </div>
      )}
    </div>
  );
}
