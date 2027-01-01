"use client";

import dynamic from "next/dynamic";

const KhudaiKingApp = dynamic(() => import("./khudai-king/khudai-king-app").then((mod) => mod.KhudaiKingApp), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[50vh] items-center justify-center text-sm">Khudai ki taiyari ho rahi hai…</div>
  ),
});

export function KhudaiKingLoader() {
  return <KhudaiKingApp />;
}
