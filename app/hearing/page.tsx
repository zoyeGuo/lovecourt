import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HearingRoom } from "@/components/hearing-room";
import { parseCaseState, type CaseSearchParams } from "@/lib/case-state";

export const metadata: Metadata = {
  title: "开庭中 | 恋爱法庭",
  description: "案件正在被正式审理，请稍候片刻。",
};

type HearingPageProps = {
  searchParams?: Promise<CaseSearchParams>;
};

export default async function HearingPage({ searchParams }: HearingPageProps) {
  const params = searchParams ? await searchParams : undefined;
  const state = parseCaseState(params);

  if (
    state.plaintiffStatements.length === 0 ||
    state.defendantStatements.length === 0
  ) {
    redirect("/filing");
  }

  return (
    <HearingRoom
      defendantStatements={state.defendantStatements}
      plaintiffStatements={state.plaintiffStatements}
      round={state.round}
    />
  );
}
