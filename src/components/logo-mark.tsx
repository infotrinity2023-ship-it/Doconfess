export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <span
      className="relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-sky-400 shadow-[0_0_24px_rgba(192,132,252,0.45)]"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 32 32" className="h-[62%] w-[62%]" aria-hidden>
        <path
          d="M6 8.5c0-2 1.6-3.5 3.5-3.5h13c1.9 0 3.5 1.5 3.5 3.5v9c0 2-1.6 3.5-3.5 3.5H15l-5 4.2V21H9.5C7.6 21 6 19.5 6 17.5v-9z"
          fill="white"
        />
        <path
          d="M16 18.2c-2.6-1.8-4.2-3.3-4.2-5 0-1.3 1-2.3 2.2-2.3.8 0 1.5.4 2 1.1.5-.7 1.2-1.1 2-1.1 1.2 0 2.2 1 2.2 2.3 0 1.7-1.6 3.2-4.2 5z"
          fill="#ec4899"
        />
      </svg>
      <span className="sparkle absolute -right-1 -top-1 text-xs">✦</span>
    </span>
  );
}
