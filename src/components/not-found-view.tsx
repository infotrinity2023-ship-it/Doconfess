"use client";

import { EmptyState } from "@/components/empty-state";
import { useApp } from "@/components/providers";

export function NotFoundView() {
  const { t } = useApp();
  return <EmptyState title={t("notFound")} body={t("empty")} />;
}
