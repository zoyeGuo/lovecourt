import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { VerdictSheet } from "@/components/verdict-sheet";
import { buildJudgement } from "@/lib/judgement";
import { parseCaseState, type CaseSearchParams } from "@/lib/case-state";

export const metadata: Metadata = {
  title: "判决结果 | 恋爱法庭",
  description: "本庭已完成审理，并给出本次小摩擦的判决结果。",
};

type VerdictPageProps = {
  searchParams?: Promise<CaseSearchParams>;
};

export default async function VerdictPage({ searchParams }: VerdictPageProps) {
  const params = searchParams ? await searchParams : undefined;
  const state = parseCaseState(params);

  if (
    state.plaintiffStatements.length === 0 ||
    state.defendantStatements.length === 0
  ) {
    redirect("/filing");
  }

  const result = await buildJudgement({
    defendantStatements: state.defendantStatements,
    dossierTypeKey: state.dossierType,
    plaintiffStatements: state.plaintiffStatements,
    round: state.round,
  });

  return <VerdictSheet result={result} state={state} />;
}
