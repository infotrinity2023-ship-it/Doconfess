"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { KALESH_CHOICES, VERDICT_LABEL, type KaleshChoice } from "@/lib/kalesh-time";
import type { CaseCard } from "@/lib/kalesh";
import { absoluteUrl } from "@/lib/site";

const CHOICE_LABEL: Record<KaleshChoice, string> = {
  a: "A galat",
  b: "B galat",
  both: "Dono galat",
  neither: "Kisi ki galti nahi",
};

export function CaseView({ id }: { id: string }) {
  const [card, setCard] = useState<CaseCard | null>(null);
  const [comments, setComments] = useState<Array<{ id: string; body: string; alias: string }>>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const data = await api<{ case: CaseCard; comments: Array<{ id: string; body: string; alias: string }> }>(`/api/court/${id}`);
    setCard(data.case);
    setComments(data.comments);
  }

  useEffect(() => {
    load().catch(() => setError("Case nahi mila."));
    // Load once per case id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function predict(choice: KaleshChoice) {
    try {
      setCard(await api<CaseCard>(`/api/court/${id}/predict`, { method: "POST", body: JSON.stringify({ choice }) }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prediction nahi hui");
    }
  }

  async function vote(choice: KaleshChoice) {
    try {
      setCard(await api<CaseCard>(`/api/court/${id}/vote`, { method: "POST", body: JSON.stringify({ choice }) }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Vote nahi hua");
    }
  }

  async function argue() {
    try {
      const data = await api<{ items: Array<{ id: string; body: string; alias: string }> }>(`/api/court/${id}/comments`, {
        method: "POST",
        body: JSON.stringify({ body: note }),
      });
      setComments(data.items);
      setNote("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Daleel nahi judi");
    }
  }

  function downloadClipping() {
    if (!card) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#f3e6c4";
    ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = "#1c140c";
    ctx.font = "700 64px serif";
    ctx.fillText("Confess Times", 70, 120);
    ctx.font = "700 54px serif";
    ctx.fillText(card.verdictLabel ?? "FAISLA BAAD MEIN", 70, 240);
    ctx.font = "32px serif";
    ctx.fillText(card.title, 70, 320);
    ctx.fillText(`${card.totalVotes} jurors`, 70, 390);
    ctx.fillStyle = "#8f1d1d";
    ctx.font = "28px serif";
    ctx.fillText("doconfess.com", 70, 1240);
    const link = document.createElement("a");
    link.download = `kalesh-${card.id.slice(0, 8)}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  if (error) return <p>{error}</p>;
  if (!card) return <div className="skeleton" />;

  const share = absoluteUrl(`/court/${card.id}`);
  const total = card.totalVotes;

  return (
    <article>
      <p className="stamp">{card.daily ? "Daily Kalesh" : card.category}</p>
      <h1 className="font-serif mt-3 text-4xl leading-tight">{card.title}</h1>
      <p className="mt-2 text-sm">Entertainment only, not a legal judgment.</p>
      <section className="clipping mt-4">
        <h2 className="font-serif text-2xl">Party A</h2>
        <p className="mt-2 text-sm leading-6">{card.partyA}</p>
      </section>
      <section className="clipping mt-3">
        <h2 className="font-serif text-2xl">Party B</h2>
        <p className="mt-2 text-sm leading-6">{card.partyB || "Party B side abhi nahi aaya."}</p>
      </section>
      <section className="mt-4">
        <h2 className="font-serif text-2xl">Saboot</h2>
        {card.evidence.map((item, index) => (
          <p key={index} className={`saboot ${item.speaker === "B" ? "saboot-b" : ""}`}>
            {item.speaker}: {item.text.replace(/^Saboot:\s*/i, "")}
          </p>
        ))}
      </section>

      {!card.myVote && !card.closed && (
        <section className="mt-4">
          <h2 className="font-serif text-xl">Predict the verdict</h2>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {KALESH_CHOICES.map((choice) => (
              <button key={choice} className={`chip tap px-3 text-sm ${card.myPrediction === choice ? "chip-on" : ""}`} onClick={() => predict(choice)}>
                {CHOICE_LABEL[choice]}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="ballot mt-4">
        <h2 className="font-serif text-2xl">Ballot</h2>
        <div className="mt-3 grid gap-2">
          {KALESH_CHOICES.map((choice) => (
            <button
              key={choice}
              className={`tap border border-black/40 px-3 py-3 text-left ${card.myVote === choice ? "bg-[#8f1d1d] text-[#f8f1de]" : ""}`}
              disabled={!!card.myVote || card.closed}
              onClick={() => vote(choice)}
            >
              {CHOICE_LABEL[choice]}
            </button>
          ))}
        </div>
      </section>

      {card.counts && (
        <section className="clipping mt-4">
          <h2 className="font-serif text-3xl">{card.verdictLabel ?? "Ab tak ke votes"}</h2>
          <p className="mt-1 text-sm">{total < 5 ? `Abhi sirf ${total} vote hain. Ginti asli hai.` : `${total} jurors`}</p>
          {KALESH_CHOICES.map((choice) => {
            const count = card.counts?.[choice] ?? 0;
            const pct = total ? Math.round((count / total) * 100) : 0;
            return (
              <div key={choice} className="mt-2">
                <div className="flex justify-between text-sm">
                  <span>{VERDICT_LABEL[choice]}</span>
                  <span>{count}</span>
                </div>
                <div className="mt-1 h-3 bg-black/10">
                  <div className="h-3 bg-[#8f1d1d]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
          <p className="stamp mt-4">doconfess.com</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="chip tap px-3 text-sm" onClick={downloadClipping}>
              Instagram story
            </button>
            <a className="chip tap px-3 text-sm" href={`https://wa.me/?text=${encodeURIComponent(`${card.title} ${share}`)}`}>
              WhatsApp
            </a>
            <button className="chip tap px-3 text-sm" onClick={() => navigator.clipboard.writeText(share)}>
              Copy link
            </button>
          </div>
        </section>
      )}

      <section className="mt-5">
        <h2 className="font-serif text-2xl">Arguments</h2>
        <div className="mt-2 space-y-2">
          {comments.map((item) => (
            <p key={item.id} className="clipping text-sm">
              <strong>{item.alias}</strong> · {item.body}
            </p>
          ))}
        </div>
        <textarea className="mt-3 min-h-20 w-full border px-3 py-2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Apni daleel likho" />
        <button className="gradient-btn tap mt-2 px-4 py-2" onClick={argue}>
          Daleel jodo
        </button>
      </section>
    </article>
  );
}
