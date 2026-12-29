"use client";

import { useApp } from "@/components/providers";
import { GOSSIP_TOPICS, POST_TYPE_META, POST_TYPES, isMidnightHour, type GossipTopic, type PostType } from "@/lib/post-types";

export { isMidnightHour };

export function TypeIcon({ type }: { type: PostType }) {
  const stroke = "#c4b5fd";
  if (type === "confess") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke={stroke} strokeWidth="1.7" aria-hidden>
        <path d="M5 6.5h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H10l-4 3v-3H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z" />
      </svg>
    );
  }
  if (type === "gossip") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke={stroke} strokeWidth="1.7" aria-hidden>
        <path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9Z" />
        <path d="M16 10h2.2a2.3 2.3 0 0 1 0 4.6H16" />
        <path d="M8 5.5c.4 1 .4 1.6 0 2.4M11.5 5c.4 1 .4 1.6 0 2.4" />
      </svg>
    );
  }
  if (type === "vent") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke={stroke} strokeWidth="1.7" aria-hidden>
        <circle cx="12" cy="12" r="8" />
        <path d="M8.5 14.5c1.2-1.4 5.8-1.4 7 0M9 9.5h.01M15 9.5h.01" />
      </svg>
    );
  }
  if (type === "life") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke={stroke} strokeWidth="1.7" aria-hidden>
        <path d="M12 3.5 13.7 9H19l-4.3 3.2L16.4 18 12 14.8 7.6 18l1.7-5.8L5 9h5.3L12 3.5Z" />
      </svg>
    );
  }
  if (type === "midnight") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke={stroke} strokeWidth="1.7" aria-hidden>
        <path d="M15 4.5A7.5 7.5 0 1 0 19.5 14 6 6 0 0 1 15 4.5Z" />
      </svg>
    );
  }
  if (type === "polls") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke={stroke} strokeWidth="1.7" aria-hidden>
        <path d="M5 19V9M12 19V5M19 19v-7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke={stroke} strokeWidth="1.7" aria-hidden>
      <path d="M4 8.5 12 13l8-4.5" />
      <path d="M4 8.5V17a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 17V8.5L12 4 4 8.5Z" />
    </svg>
  );
}

export function TypeTiles({
  value,
  onChange,
  midnight,
}: {
  value?: PostType | "";
  onChange: (type: PostType) => void;
  midnight?: boolean;
}) {
  const { t } = useApp();
  return (
    <div className="grid grid-cols-2 gap-3">
      {POST_TYPES.map((type) => {
        const meta = POST_TYPE_META[type];
        const on = value === type;
        const glow = midnight && type === "midnight";
        return (
          <button
            key={type}
            type="button"
            onClick={() => onChange(type)}
            className={`type-tile tap text-left ${on ? "type-tile-on" : ""} ${glow ? "type-tile-moon" : ""}`}
          >
            <TypeIcon type={type} />
            <p className="mt-3 font-semibold">
              {meta.icon} {t(meta.labelKey)}
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">{t(meta.hintKey)}</p>
            {type === "gossip" && <p className="mt-2 text-[11px] text-fuchsia-100/80">{t("gossipNote")}</p>}
            {glow && <p className="mt-2 text-[11px] text-sky-100">{t("midnightNow")}</p>}
          </button>
        );
      })}
    </div>
  );
}

export function GossipTopics({
  value,
  onChange,
}: {
  value: GossipTopic | "";
  onChange: (topic: GossipTopic | "") => void;
}) {
  const { t } = useApp();
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {GOSSIP_TOPICS.map((topic) => (
        <button
          key={topic}
          type="button"
          className={`tap rounded-full px-3 text-xs ${value === topic ? "chip-on" : "chip"}`}
          onClick={() => onChange(value === topic ? "" : topic)}
        >
          {t(
            topic === "workplace"
              ? "topicWorkplace"
              : topic === "relationship"
                ? "topicRelationship"
                : topic === "family"
                  ? "topicFamily"
                  : topic === "relatives"
                    ? "topicRelatives"
                    : topic === "friends"
                      ? "topicFriends"
                      : "topicCollege",
          )}
        </button>
      ))}
    </div>
  );
}
