"use client";

const COLORS = ["#f9a8d4", "#c4b5fd", "#67e8f9", "#fde68a", "#fb7185", "#a78bfa"];

export function Confetti({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className="confetti pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden>
      {Array.from({ length: 28 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${6 + ((i * 17) % 88)}%`,
            top: `${8 + (i % 5) * 4}%`,
            background: COLORS[i % COLORS.length],
            animationDelay: `${(i % 8) * 40}ms`,
          }}
        />
      ))}
    </div>
  );
}
