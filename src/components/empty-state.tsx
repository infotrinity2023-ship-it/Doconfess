export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="glass mx-auto max-w-md rounded-[28px] px-6 py-10 text-center">
      <svg viewBox="0 0 120 120" className="mx-auto h-24 w-24" aria-hidden>
        <defs>
          <linearGradient id="emptyGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8b5cf6" />
            <stop offset="1" stopColor="#ec4899" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="46" fill="url(#emptyGlow)" opacity="0.25" />
        <circle cx="60" cy="60" r="28" fill="none" stroke="url(#emptyGlow)" strokeWidth="3" />
        <path d="M42 64c6 8 30 8 36 0" fill="none" stroke="#f9a8d4" strokeWidth="3" strokeLinecap="round" />
        <circle cx="50" cy="54" r="3" fill="#f6f1ff" />
        <circle cx="70" cy="54" r="3" fill="#f6f1ff" />
      </svg>
      <p className="mt-3 text-2xl" aria-hidden>
        ✨ 💬 🫶
      </p>
      <h2 className="font-serif mt-2 text-2xl">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{body}</p>
    </div>
  );
}
