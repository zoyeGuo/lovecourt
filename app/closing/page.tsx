import type { Metadata } from "next";
import { ClosingNote } from "@/components/closing-note";

export const metadata: Metadata = {
  title: "本案已结 | 恋爱法庭",
  description: "本庭退场前，留一句软一点的话给还想一起走下去的人。",
};

export default function ClosingPage() {
  return <ClosingNote />;
}
