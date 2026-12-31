"use client";

export function CaseHud({
  hearts,
  maxHearts = 3,
  clock,
  message,
  hints,
  onHint,
}: {
  hearts?: number;
  maxHearts?: number;
  clock: string;
  message: string;
  hints: number;
  onHint?: () => void;
}) {
  return (
    <div className="case-slip sticky z-30 mt-2 px-3 py-2" style={{ top: "var(--header-h)" }}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm">
          {hearts != null ? `${"❤️".repeat(hearts)}${"🖤".repeat(Math.max(0, maxHearts - hearts))} · ` : ""}
          {clock}
        </p>
        {onHint && (
          <button className="chip tap px-3 text-xs" onClick={onHint} type="button">
            Hint · 5 XP
          </button>
        )}
      </div>
      <p className="mt-1 text-sm leading-6" aria-live="polite">
        {message}
      </p>
      {hints > 0 && <p className="text-xs">Hints: {hints}</p>}
    </div>
  );
}

export function clockLabel(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
