"use client";

import { useEffect } from "react";
import { STICKER_IDS, type StickerId } from "@/lib/stickers";
import { StickerArt } from "./sticker-art";
import { useApp } from "./providers";

export function StickerTray({
  open,
  value,
  onPick,
  onClose,
}: {
  open: boolean;
  value: StickerId | null;
  onPick: (id: StickerId | null) => void;
  onClose: () => void;
}) {
  const { t } = useApp();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <button className="sheet-backdrop" aria-label={t("close")} onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={t("stickers")}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-2xl">{t("stickers")}</h2>
          <button className="chip tap rounded-full px-3 text-sm" onClick={onClose}>
            {t("close")}
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {STICKER_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className={`sticker-tile tap rounded-3xl p-2 ${value === id ? "ring-2 ring-fuchsia-300/70" : ""}`}
              onClick={() => {
                onPick(value === id ? null : id);
                onClose();
              }}
            >
              <StickerArt id={id} size={72} />
            </button>
          ))}
        </div>
        {value && (
          <button className="chip tap mt-3 w-full rounded-2xl" onClick={() => { onPick(null); onClose(); }}>
            {t("removeSticker")}
          </button>
        )}
      </div>
    </>
  );
}
