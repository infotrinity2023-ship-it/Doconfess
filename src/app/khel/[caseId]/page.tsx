import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnomalyGame } from "@/components/anomaly-game";
import { AuctionGame } from "@/components/auction-game";
import { ConfessionMystery } from "@/components/confession-mystery";
import { CrimeIq } from "@/components/crime-iq";
import { DinnerGame } from "@/components/dinner-game";
import { JourneyGame } from "@/components/journey-game";
import { ObjectionGame } from "@/components/objection-game";
import { RouletteGame } from "@/components/roulette-game";
import { WitnessGame } from "@/components/witness-game";
import { GAME_FILES } from "@/lib/games";
import { absoluteUrl } from "@/lib/site";

const NEW_IDS = [
  "crime-iq",
  "30-second-witness",
  "something-isnt-right",
  "impossible-journey",
  "evidence-auction",
  "last-dinner",
  "false-confession",
  "objection",
  "confession-roulette",
] as const;

type NewId = (typeof NEW_IDS)[number];

function isNewId(value: string): value is NewId {
  return (NEW_IDS as readonly string[]).includes(value);
}

export function generateStaticParams() {
  return NEW_IDS.map((caseId) => ({ caseId }));
}

export async function generateMetadata({ params }: { params: Promise<{ caseId: string }> }): Promise<Metadata> {
  const { caseId } = await params;
  const game = GAME_FILES.find((item) => item.id === caseId);
  if (!game) return { title: "Khel" };
  return {
    title: game.title,
    description: game.blurb,
    alternates: { canonical: absoluteUrl(game.href) },
  };
}

export default async function NewGamePage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  if (!isNewId(caseId)) notFound();
  if (caseId === "crime-iq") return <CrimeIq />;
  if (caseId === "30-second-witness") return <WitnessGame />;
  if (caseId === "something-isnt-right") return <AnomalyGame />;
  if (caseId === "impossible-journey") return <JourneyGame />;
  if (caseId === "evidence-auction") return <AuctionGame />;
  if (caseId === "last-dinner") return <DinnerGame />;
  if (caseId === "false-confession") return <ConfessionMystery />;
  if (caseId === "objection") return <ObjectionGame />;
  return <RouletteGame />;
}
