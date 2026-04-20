import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { QuestionFlow } from "@/components/question-flow";
import { buildCaseQuery, parseCaseState, type CaseSearchParams } from "@/lib/case-state";
import type { JudgeQuestion } from "@/lib/judge-protocol";

export const metadata: Metadata = {
  title: "本庭追问 | 恋爱法庭",
  description: "本庭已经捞到还没说清的那一句，现在轮到你们补一句关键人话。",
};

function buildQuestion(
  prefix: "q1" | "q2",
  params?: CaseSearchParams,
): JudgeQuestion | null {
  const targetValue = params?.[`${prefix}_target`];
  const questionValue = params?.[`${prefix}_question`];
  const reasonValue = params?.[`${prefix}_reason`];
  const targetSide =
    Array.isArray(targetValue) ? targetValue[0] : targetValue;
  const question =
    Array.isArray(questionValue) ? questionValue[0] : questionValue;
  const reason = Array.isArray(reasonValue) ? reasonValue[0] : reasonValue;

  if (
    (targetSide !== "plaintiff" && targetSide !== "defendant") ||
    !question ||
    !reason
  ) {
    return null;
  }

  return {
    id: prefix,
    question,
    reason,
    targetSide,
  };
}

type QuestionPageProps = {
  searchParams?: Promise<CaseSearchParams>;
};

export default async function QuestionPage({ searchParams }: QuestionPageProps) {
  const params = searchParams ? await searchParams : undefined;
  const state = parseCaseState(params);

  if (
    state.plaintiffStatements.length === 0 ||
    state.defendantStatements.length === 0
  ) {
    redirect("/filing");
  }

  const questionOne = buildQuestion("q1", params);
  const questionTwo = buildQuestion("q2", params);

  if (!questionOne || !questionTwo) {
    redirect(`/hearing?${buildCaseQuery(state).toString()}`);
  }

  return (
    <QuestionFlow
      questions={[questionOne, questionTwo]}
      state={state}
    />
  );
}
