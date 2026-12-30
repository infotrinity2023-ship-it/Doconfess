"use client";

import { useState } from "react";
import { api } from "@/lib/client";
import { KALESH_CATEGORIES } from "@/lib/kalesh-time";
import { absoluteUrl } from "@/lib/site";

export default function SubmitKaleshPage() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<(typeof KALESH_CATEGORIES)[number]>("Relationship");
  const [partyA, setPartyA] = useState("");
  const [partyB, setPartyB] = useState("");
  const [error, setError] = useState("");
  const [invite, setInvite] = useState("");

  async function submit() {
    setError("");
    try {
      const created = await api<{ inviteToken: string }>("/api/court/submit", {
        method: "POST",
        body: JSON.stringify({ title, category, partyA, partyB }),
      });
      setInvite(absoluteUrl(`/court/invite/${created.inviteToken}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit");
    }
  }

  return (
    <div className="clipping mx-auto max-w-xl">
      <h1 className="font-serif text-3xl">Submit Your Kalesh</h1>
      <p className="mt-2 text-sm">Anonymous. Admin approval ke baad publish hoga. Entertainment only.</p>
      <label className="mt-4 block text-sm">
        Case title
        <input className="mt-1 w-full border px-3 py-3" value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="mt-3 block text-sm">
        Category
        <select className="mt-1 w-full border px-3 py-3" value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
          {KALESH_CATEGORIES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label className="mt-3 block text-sm">
        Party A side
        <textarea className="mt-1 min-h-32 w-full border px-3 py-3" value={partyA} onChange={(e) => setPartyA(e.target.value)} />
      </label>
      <label className="mt-3 block text-sm">
        Party B side, optional
        <textarea className="mt-1 min-h-24 w-full border px-3 py-3" value={partyB} onChange={(e) => setPartyB(e.target.value)} />
      </label>
      {error && <p className="mt-2 text-sm">{error}</p>}
      <button className="gradient-btn tap mt-4 w-full py-3" onClick={submit}>
        Bhejo, approval queue mein
      </button>
      {invite && (
        <div className="mt-4">
          <p className="font-serif text-xl">Apna paksh rakho</p>
          <p className="mt-1 text-sm">Doosri party ko yeh link bhejo, taaki woh apna side likh sake.</p>
          <p className="mt-2 break-all text-sm">{invite}</p>
          <button className="chip tap mt-2 px-3 text-sm" onClick={() => navigator.clipboard.writeText(invite)}>
            Copy link
          </button>
        </div>
      )}
    </div>
  );
}
