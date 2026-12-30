"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";

export default function InvitePage() {
  const { token } = useParams<{ token: string }>();
  const [partyA, setPartyA] = useState("");
  const [partyB, setPartyB] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ party_a: string; party_b: string | null }>(`/api/court/invite/${token}`)
      .then((row) => {
        setPartyA(row.party_a);
        if (row.party_b) setDone(true);
      })
      .catch(() => setError("Yeh link ab kaam nahi karta."));
  }, [token]);

  async function send() {
    setError("");
    try {
      await api(`/api/court/invite/${token}`, { method: "POST", body: JSON.stringify({ partyB }) });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    }
  }

  return (
    <div className="clipping mx-auto max-w-xl">
      <h1 className="font-serif text-3xl">Apna paksh rakho</h1>
      <p className="mt-3 text-sm leading-6">{partyA}</p>
      {done ? (
        <p className="mt-4">Party B side file ho gaya. Admin review ke baad case dikhega.</p>
      ) : (
        <>
          <textarea className="mt-4 min-h-32 w-full border px-3 py-3" value={partyB} onChange={(e) => setPartyB(e.target.value)} placeholder="Aapka paksh" />
          <button className="gradient-btn tap mt-3 w-full py-3" onClick={send}>
            Side jama karo
          </button>
        </>
      )}
      {error && <p className="mt-2 text-sm">{error}</p>}
    </div>
  );
}
