"use client";

import { useEffect, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { useApp } from "@/components/providers";

type Queue = {
  enabled: boolean;
  confessions: Array<{
    id: string;
    body: string;
    alias: string;
    report_count: number;
    hidden: boolean;
    pending_review?: boolean;
    pinned: boolean;
  }>;
  comments: Array<{ id: string; body: string; alias: string; report_count: number; hidden: boolean; pending_review?: boolean }>;
  logs?: Array<{ id: string; target_type: string; target_id: string; action: string; reason: string; detail: string | null; created_at: string }>;
  cases?: Array<{ id: string; title: string; category: string; party_a: string; party_b: string | null }>;
};

function excerpt(text: string) {
  return text.length > 280 ? `${text.slice(0, 277).trimEnd()}…` : text;
}

export default function AdminPage() {
  const { t } = useApp();
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [queue, setQueue] = useState<Queue | null>(null);
  const [backupNote, setBackupNote] = useState("");
  const [sourceUrl, setSourceUrl] = useState("https://confess-globe.apps.grok.bot");
  const [sourcePassword, setSourcePassword] = useState("");

  async function refresh() {
    const status = await fetch("/api/admin/status").then((r) => r.json());
    setEnabled(status.enabled);
    setSignedIn(status.signedIn);
    if (status.enabled && status.signedIn) {
      const data = await fetch("/api/admin/queue").then((r) => r.json());
      setQueue(data);
    }
  }

  useEffect(() => {
    refresh().catch(() => setEnabled(false));
  }, []);

  async function login() {
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not sign in");
      return;
    }
    setPassword("");
    await refresh();
  }

  async function act(action: string, targetType: string, targetId: string) {
    await fetch("/api/admin/action", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, targetType, targetId }),
    });
    await refresh();
  }

  if (enabled === null) return <div className="skeleton mx-auto max-w-lg" />;
  if (!enabled) {
    return (
      <div className="glass mx-auto max-w-lg rounded-[28px] p-6">
        <h1 className="font-serif text-3xl">{t("admin")}</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">{t("adminDisabled")}</p>
      </div>
    );
  }
  if (!signedIn) {
    return (
      <div className="glass mx-auto max-w-lg rounded-[28px] p-6">
        <h1 className="font-serif text-3xl">{t("admin")}</h1>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t("adminPassword")}
          className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-3"
        />
        {error && <p className="mt-2 text-sm text-rose-300">{error}</p>}
        <button className="gradient-btn tap mt-4 w-full rounded-2xl" onClick={login}>
          {t("signIn")}
        </button>
      </div>
    );
  }

  async function downloadBackup() {
    setBackupNote("");
    const res = await fetch("/api/admin/export");
    if (!res.ok) {
      setBackupNote("Could not download the backup.");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "doconfess-backup.json";
    link.click();
    URL.revokeObjectURL(url);
    setBackupNote("Backup downloaded.");
  }

  async function uploadBackup(file: File | undefined) {
    if (!file) return;
    setBackupNote("");
    const backup = JSON.parse(await file.text()) as unknown;
    const res = await fetch("/api/admin/import", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ backup, replace: true }),
    });
    const data = await res.json().catch(() => ({}));
    setBackupNote(res.ok ? "Backup imported." : data.error || "Import failed.");
    if (res.ok) await refresh();
  }

  async function pullSource() {
    setBackupNote("");
    const res = await fetch("/api/admin/import", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sourceUrl, sourcePassword, replace: true }),
    });
    const data = await res.json().catch(() => ({}));
    setBackupNote(res.ok ? "Live data imported." : data.error || "Import failed.");
    if (res.ok) await refresh();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-serif text-4xl">{t("admin")}</h1>
      <div className="glass mt-5 rounded-3xl p-4">
        <h2 className="font-serif text-2xl">Data backup</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Download every post, comment, poll, court case, vote, and XP row. Import replaces the current database.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="chip tap rounded-full px-3 text-xs" onClick={downloadBackup}>
            Download backup
          </button>
          <label className="chip tap rounded-full px-3 text-xs">
            Import backup file
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(event) => uploadBackup(event.target.files?.[0])}
            />
          </label>
        </div>
        <input
          value={sourceUrl}
          onChange={(event) => setSourceUrl(event.target.value)}
          className="mt-3 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-sm"
          placeholder="Source site URL"
        />
        <input
          type="password"
          value={sourcePassword}
          onChange={(event) => setSourcePassword(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-sm"
          placeholder="Source admin password"
        />
        <button className="chip tap mt-2 rounded-full px-3 text-xs" onClick={pullSource}>
          Pull from source site
        </button>
        {backupNote && <p className="mt-2 text-sm text-[var(--muted)]">{backupNote}</p>}
      </div>
      <div className="mt-5 space-y-3">
        {(queue?.cases?.length ?? 0) > 0 && <h2 className="font-serif text-2xl">Kalesh approval queue</h2>}
        {queue?.cases?.map((item) => (
          <div key={item.id} className="glass rounded-3xl p-4">
            <p className="text-xs uppercase tracking-wide">{item.category}</p>
            <h3 className="font-serif text-xl">{item.title}</h3>
            <p className="mt-2 text-sm leading-6">{excerpt(item.party_a)}</p>
            {item.party_b && <p className="mt-2 text-sm leading-6">{excerpt(item.party_b)}</p>}
            <div className="mt-2 flex gap-2">
              <button className="chip tap rounded-full px-3 text-xs" onClick={() => act("approve", "case", item.id)}>
                Approve
              </button>
              <button className="chip tap rounded-full px-3 text-xs" onClick={() => act("reject", "case", item.id)}>
                Reject
              </button>
            </div>
          </div>
        ))}
        {(queue?.confessions.length ?? 0) === 0 && (queue?.comments.length ?? 0) === 0 && (queue?.cases?.length ?? 0) === 0 && (
          <EmptyState title={t("noReports")} body={t("empty")} />
        )}
        {queue?.confessions.map((item) => (
          <div key={item.id} className="glass rounded-3xl p-4">
            <p className="text-sm leading-6">{excerpt(item.body)}</p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {item.alias} · {item.report_count} reports {item.hidden ? "· hidden" : ""} {item.pending_review ? "· pending review" : ""} {item.pinned ? "· pinned" : ""}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button className="chip tap rounded-full px-3 text-xs" onClick={() => act("restore", "confession", item.id)}>
                {t("restore")}
              </button>
              <button className="chip tap rounded-full px-3 text-xs" onClick={() => act("delete", "confession", item.id)}>
                {t("delete")}
              </button>
              <button
                className="chip tap rounded-full px-3 text-xs"
                onClick={() => act(item.pinned ? "unpin" : "pin", "confession", item.id)}
              >
                {item.pinned ? t("unpin") : t("pin")}
              </button>
            </div>
          </div>
        ))}
        {queue?.comments.map((item) => (
          <div key={item.id} className="glass rounded-3xl p-4">
            <p className="text-sm leading-6">{excerpt(item.body)}</p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Comment · {item.alias} · {item.report_count} reports {item.pending_review ? "· pending review" : ""}
            </p>
            <div className="mt-2 flex gap-2">
              <button className="chip tap rounded-full px-3 text-xs" onClick={() => act("restore", "comment", item.id)}>
                {t("restore")}
              </button>
              <button className="chip tap rounded-full px-3 text-xs" onClick={() => act("delete", "comment", item.id)}>
                {t("delete")}
              </button>
            </div>
          </div>
        ))}
      </div>
      {(queue?.logs?.length ?? 0) > 0 && (
        <div className="mt-8">
          <h2 className="font-serif text-2xl">Moderation log</h2>
          <div className="mt-3 space-y-2">
            {queue?.logs?.map((item) => (
              <div key={item.id} className="glass rounded-2xl p-3 text-xs text-[var(--muted)]">
                {item.action} · {item.reason} · {item.target_type} {item.target_id.slice(0, 8)}
                {item.detail ? ` · ${item.detail}` : ""}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
