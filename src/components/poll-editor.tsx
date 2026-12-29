"use client";

import { useApp } from "@/components/providers";
import {
  DEFAULT_POLL_OPTIONS,
  MAX_POLL_OPTION_CHARS,
  MAX_POLL_OPTIONS,
  MAX_POLL_QUESTION_CHARS,
  POLL_DURATIONS,
  type PollDuration,
} from "@/lib/post-types";
import { graphemeLength } from "@/lib/unicode";

const PRESETS: Array<{ id: string; label: string; options: string[] }> = [
  { id: "haan", label: "Haan / Nahi", options: ["Haan", "Nahi"] },
  { id: "sahi", label: "Sahi / Galat", options: ["Sahi", "Galat"] },
  { id: "kaun", label: "Kaun galat hai?", options: [...DEFAULT_POLL_OPTIONS] },
  { id: "rate", label: "Rate 1-5 ⭐", options: ["1 ⭐", "2 ⭐", "3 ⭐", "4 ⭐", "5 ⭐"] },
];

export function PollEditor({
  question,
  options,
  duration,
  required,
  onQuestion,
  onOptions,
  onDuration,
}: {
  question: string;
  options: string[];
  duration: PollDuration;
  required?: boolean;
  onQuestion: (value: string) => void;
  onOptions: (value: string[]) => void;
  onDuration: (value: PollDuration) => void;
}) {
  const { t } = useApp();

  function setOption(index: number, value: string) {
    onOptions(options.map((item, i) => (i === index ? value : item)));
  }

  return (
    <div className="mt-3 space-y-3">
      <input
        value={question}
        onChange={(e) => onQuestion(e.target.value)}
        placeholder={required ? t("pollQuestionRequired") : t("pollQuestionOptional")}
        className="min-h-11 w-full rounded-2xl border border-white/10 bg-white/5 px-3 text-sm outline-none"
      />
      <p className="text-right text-xs text-[var(--muted)]">
        {MAX_POLL_QUESTION_CHARS - graphemeLength(question)} {t("charsLeft")}
      </p>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="chip tap rounded-full px-3 text-xs"
            onClick={() => onOptions(preset.options)}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {options.map((option, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              value={option}
              onChange={(e) => setOption(index, e.target.value)}
              placeholder={`${t("pollOption")} ${index + 1}`}
              className="min-h-11 w-full rounded-2xl border border-white/10 bg-white/5 px-3 text-sm outline-none"
            />
            <button
              type="button"
              className="chip tap h-11 w-11 shrink-0 rounded-full"
              aria-label={t("removeOption")}
              onClick={() => onOptions(options.filter((_, i) => i !== index))}
              disabled={options.length <= 2}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      {options.some((option) => graphemeLength(option) > MAX_POLL_OPTION_CHARS) && (
        <p className="text-xs text-rose-300">{t("pollOptionLong")}</p>
      )}
      {options.length < MAX_POLL_OPTIONS && (
        <button
          type="button"
          className="chip tap rounded-full px-3 text-sm"
          onClick={() => onOptions([...options, ""])}
        >
          {t("addOption")}
        </button>
      )}
      <div>
        <p className="mb-2 text-xs text-[var(--muted)]">{t("pollDuration")}</p>
        <div className="flex flex-wrap gap-2">
          {POLL_DURATIONS.map((item) => (
            <button
              key={item}
              type="button"
              className={`tap rounded-full px-3 text-xs ${duration === item ? "chip-on" : "chip"}`}
              onClick={() => onDuration(item)}
            >
              {item === "24h"
                ? t("pollDay")
                : item === "3d"
                  ? t("pollThreeDays")
                  : item === "7d"
                    ? t("pollWeek")
                    : t("pollNoEnd")}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
