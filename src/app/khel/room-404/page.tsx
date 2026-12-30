import type { Metadata } from "next";
import { Room404 } from "@/components/room-404";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Room 404",
  description: "A solo hotel escape room on DoConfess.",
  alternates: { canonical: absoluteUrl("/khel/room-404") },
};

export default function RoomPage() {
  return <Room404 />;
}
