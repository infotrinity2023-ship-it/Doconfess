import { aliasLook } from "@/lib/look";

export function AliasAvatar({ alias, size = 36 }: { alias: string; size?: number }) {
  const look = aliasLook(alias);
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-2xl text-base shadow-lg"
      style={{ width: size, height: size, background: look.background }}
      aria-hidden
    >
      {look.emoji}
    </span>
  );
}
