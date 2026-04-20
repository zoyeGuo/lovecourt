"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { buildCaseQuery, type CaseState } from "@/lib/case-state";
import type { JudgeQuestion } from "@/lib/judge-protocol";

type QuestionFlowProps = {
  questions: JudgeQuestion[];
  state: CaseState;
};

function sideLabel(targetSide: JudgeQuestion["targetSide"]) {
  return targetSide === "plaintiff" ? "原告补一句" : "被告补一句";
}

function roundTitle(round: number) {
  return round > 1 ? "本庭再问一句" : "本庭先问一句";
}

export function QuestionFlow({
  questions,
  state,
}: QuestionFlowProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>(["", ""]);
  const currentQuestion = questions[currentIndex];
  const currentValue = answers[currentIndex];
  const canContinue = useMemo(
    () => currentValue.trim().length >= 6,
    [currentValue],
  );

  const submit = () => {
    if (!canContinue) {
      return;
    }

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((index) => index + 1);
      return;
    }

    const nextPlaintiffStatements = [...state.plaintiffStatements];
    const nextDefendantStatements = [...state.defendantStatements];

    questions.forEach((question, index) => {
      const answer = answers[index]?.trim();

      if (!answer) {
        return;
      }

      if (question.targetSide === "plaintiff") {
        nextPlaintiffStatements.push(answer);
        return;
      }

      nextDefendantStatements.push(answer);
    });

    const params = buildCaseQuery({
      defendantStatements: nextDefendantStatements,
      plaintiffStatements: nextPlaintiffStatements,
      round: state.round + 1,
    });

    router.push(`/hearing?${params.toString()}`);
  };

  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#fbf3e7] text-[#482b1c]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,248,231,0.94),transparent_36%),linear-gradient(180deg,#fffdf8_0%,#fbf4e8_46%,#f5e7d2_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.38)_24%,rgba(255,248,238,0.12)_42%,rgba(248,239,228,0.74)_84%,rgba(248,239,228,0.94)_100%)]" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center">
        <div className="relative w-[min(118vw,34rem)]">
          <div className="absolute inset-x-0 top-[18.5%] z-20 flex justify-center px-4">
            <div className="w-[min(70vw,15rem)] animate-surface-rise [animation-delay:180ms] [animation-fill-mode:both]">
              <div className="relative rounded-[1.35rem] border border-[#a06b42]/12 bg-white/86 px-3 py-3.5 text-center shadow-[0_1.3rem_3rem_rgba(121,72,33,0.12)] backdrop-blur-md">
                <p className="text-[0.9rem] font-semibold leading-6 text-[#4a2d1d] [text-wrap:balance]">
                  {currentQuestion.question}
                </p>
                <span className="absolute left-1/2 top-full h-3 w-3 -translate-x-1/2 -translate-y-[0.3rem] rotate-45 border-b border-r border-[#a06b42]/12 bg-white/86" />
              </div>
            </div>
          </div>

          <img
            src="/9-16/查阅卷宗.JPG"
            alt=""
            width={900}
            height={1600}
            className="h-auto w-full select-none object-contain opacity-[0.94]"
            loading="eager"
            decoding="async"
          />
        </div>
      </div>

      <div
        className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[28rem] flex-col px-5"
        style={{
          paddingBottom: "max(1.1rem, env(safe-area-inset-bottom))",
          paddingTop: "max(1.1rem, env(safe-area-inset-top))",
        }}
      >
        <div className="animate-surface-rise">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#8f603b]/10 bg-white/72 px-3.5 py-2 text-[0.8rem] font-semibold tracking-[0.02em] text-[#6b452e] shadow-[0_0.8rem_2rem_rgba(124,78,42,0.08)] backdrop-blur-md">
            <span className="inline-flex gap-1.5">
              {questions.map((question, index) => (
                <span
                  key={question.id}
                  className={[
                    "h-2 w-2 rounded-full",
                    index <= currentIndex ? "bg-[#7c4b2c]" : "bg-[#cfb398]",
                  ].join(" ")}
                />
              ))}
            </span>
            <span>{sideLabel(currentQuestion.targetSide)}</span>
          </div>
        </div>

        <section className="animate-surface-rise pt-3 [animation-delay:140ms] [animation-fill-mode:both]">
          <h1 className="max-w-[11rem] text-[1.5rem] font-semibold leading-[1.34] tracking-[-0.04em] text-[#4a2d1d] [text-wrap:balance]">
            {roundTitle(state.round)}
          </h1>
        </section>

        <section className="relative mt-auto pb-1">
          <article className="mt-3 animate-surface-rise rounded-[1.72rem] border border-[#9e6a43]/10 bg-white/76 p-4 shadow-[0_1.4rem_3.5rem_rgba(120,72,34,0.14)] backdrop-blur-xl [animation-delay:280ms] [animation-fill-mode:both]">
            <div className="flex items-start justify-between gap-4">
              <p className="text-[0.76rem] font-semibold tracking-[0.08em] text-[#8b6244]">
                补一句人话
              </p>
              <span className="shrink-0 rounded-full bg-[#fff6ea] px-3 py-1.5 text-[0.74rem] font-semibold text-[#8b6244]">
                {currentValue.trim().length} 字
              </span>
            </div>

            <label className="mt-4 block">
              <span className="sr-only">{currentQuestion.question}</span>
              <div className="rounded-[1.24rem] bg-[#fff8ef] px-4 py-3">
                <textarea
                  value={currentValue}
                  onChange={(event) => {
                    const nextAnswers = [...answers];
                    nextAnswers[currentIndex] = event.target.value;
                    setAnswers(nextAnswers);
                  }}
                  placeholder={`请${currentQuestion.targetSide === "plaintiff" ? "原告" : "被告"}只补这一句最关键的人话，不要把上一轮全文重写。`}
                  className="min-h-28 w-full resize-none border-0 bg-transparent text-[0.98rem] leading-7 text-[#4f3223] outline-none placeholder:text-[#ad8b72]"
                />
              </div>
            </label>

            <p className="mt-3 px-1 text-[0.8rem] text-[#8b694f]">
              至少写 6 个字，别拿“嗯”“算了”糊弄本庭。
            </p>
          </article>

          <button
            type="button"
            onClick={submit}
            disabled={!canContinue}
            className="mt-4 flex min-h-14 w-full animate-surface-rise items-center justify-center rounded-[1.2rem] bg-[linear-gradient(180deg,#6c4327_0%,#53321e_100%)] px-5 text-[1rem] font-semibold text-[#fffaf5] shadow-[0_0.9rem_1.8rem_rgba(95,56,25,0.22)] transition [animation-delay:340ms] [animation-fill-mode:both] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {currentIndex < questions.length - 1 ? "让另一位接话" : "交回本庭桌上"}
          </button>
        </section>
      </div>
    </main>
  );
}
