"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import HomeFeed from "@/components/home-feed";
import { api } from "@/lib/client";
import { msUntilVerdict } from "@/lib/kalesh-time";
import type { CaseCard } from "@/lib/kalesh";

type HomeCourt = {
  daily: CaseCard | null;
  more: CaseCard[];
  jurorsVoting: number;
  yesterdayVotes: number;
  closed: boolean;
};

function issueNumber(date: Date) {
  const start = Date.UTC(2026, 0, 1);
  return Math.max(1, Math.floor((date.getTime() - start) / 86400000) + 1);
}

export function FrontPage() {
  const [court, setCourt] = useState<HomeCourt | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    api<HomeCourt>("/api/court?home=1").then(setCourt).catch(() => setCourt(null));
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const dateLabel = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
  const left = msUntilVerdict(now);
  const hours = Math.floor(left / 3600000);
  const minutes = Math.floor((left % 3600000) / 60000);

  return (
    <div>
      <header className="masthead">
        <div className="mast-meta">
          <span>Vol. 1</span>
          <span>Issue {issueNumber(now)}</span>
          <span>doconfess.com</span>
        </div>
        <h1 className="font-mast">Confess Times</h1>
        <p className="font-type text-sm">{dateLabel}</p>
        <p className="mt-1 text-base italic">Feel free to express yourself</p>
      </header>

      <div className="ticker" aria-live="polite">
        {court
          ? `${court.jurorsVoting} ${court.jurorsVoting === 1 ? "juror" : "jurors"} voted in the last day · Yesterday ${court.yesterdayVotes} ${court.yesterdayVotes === 1 ? "vote was" : "votes were"} cast`
          : "Court desk is opening the morning edition"}
      </div>

      {court?.daily && (
        <article className="clipping mb-4">
          <p className="stamp">Breaking Kalesh</p>
          <h2 className="font-serif mt-3 text-3xl leading-tight">{court.daily.title}</h2>
          <p className="mt-2 text-[17px] leading-7">{court.daily.partyA}</p>
          <p className="stamp mt-3">Faisla raat 9 baje</p>
          <p className="mt-2 text-sm">
            {court.closed ? "Aaj ka faisla aa chuka hai." : `Countdown: ${hours}h ${minutes}m`}
          </p>
          <Link href={`/court/${court.daily.id}`} className="gradient-btn tap mt-3 inline-flex px-4 py-2 text-sm">
            Court mein chalo
          </Link>
        </article>
      )}

      <section className="mb-5">
        <h2 className="font-serif text-2xl">Aaj ke aur kalesh</h2>
        <div className="column-rule" />
        <div className="grid grid-cols-2 gap-3">
          {(court?.more ?? []).map((item) => (
            <Link key={item.id} href={`/court/${item.id}`} className="clipping block">
              <p className="text-[10px] uppercase tracking-wide">{item.category}</p>
              <h3 className="font-serif mt-1 text-base leading-5">{item.title}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-2xl">Confession Corner</h2>
        <div className="column-rule" />
        <HomeFeed compact />
      </section>
    </div>
  );
}
