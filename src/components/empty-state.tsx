export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="glass mx-auto max-w-md px-6 py-10 text-center">
      <svg viewBox="0 0 120 120" className="mx-auto h-24 w-24" aria-hidden>
        <rect x="28" y="22" width="64" height="78" fill="#f7edd4" stroke="#2b2118" />
        <path d="M40 42h40M40 54h40M40 66h28" stroke="#8b2e1f" strokeWidth="2" />
      </svg>
      <p className="stamp mt-3">Khaali panna</p>
      <h2 className="font-serif mt-2 text-2xl">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{body}</p>
    </div>
  );
}
