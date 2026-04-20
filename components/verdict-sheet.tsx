import Link from "next/link";
import { CaseRecorder } from "@/components/case-recorder";
import { type CaseState } from "@/lib/case-state";
import { FURIOUS_CLOSING_COPY } from "@/lib/closing-copy";
import type { JudgementResult } from "@/lib/judgement";

type VerdictSheetProps = {
  result: JudgementResult;
  state: CaseState;
};

export function VerdictSheet({ result, state }: VerdictSheetProps) {
  const plaintiffWidth = `${result.faultRatio?.plaintiff ?? 50}%`;
  const defendantWidth = `${result.faultRatio?.defendant ?? 50}%`;

  if (result.mode === "furious") {
    return (
      <main className="relative min-h-dvh overflow-hidden bg-[#fdf6ea] text-[#472919]">
        <CaseRecorder result={result} state={state} />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,244,215,0.94),transparent_38%),linear-gradient(180deg,#fffdf9_0%,#fff7ed_44%,#fff0df_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.94)_0%,rgba(255,255,255,0.38)_22%,rgba(255,248,236,0.08)_42%,rgba(255,243,223,0.68)_82%,rgba(255,243,223,0.97)_100%)]" />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center">
          <div className="w-[min(118vw,34rem)] animate-surface-rise [animation-delay:180ms] [animation-fill-mode:both]">
            <img
              src="/9-16/狂躁.JPG"
              alt=""
              width={900}
              height={1600}
              className="h-auto w-full select-none object-contain drop-shadow-[0_1.6rem_2.8rem_rgba(98,58,24,0.18)]"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>

        <div
          className="relative z-20 mx-auto flex min-h-dvh w-full max-w-[28rem] flex-col px-5"
          style={{
            paddingBottom: "max(1.15rem, env(safe-area-inset-bottom))",
            paddingTop: "max(1.05rem, env(safe-area-inset-top))",
          }}
        >
          <div className="animate-surface-rise">
            <div className="inline-flex items-center rounded-full border border-[#8e6038]/10 bg-white/72 px-3.5 py-2 text-[0.8rem] font-semibold tracking-[0.02em] text-[#6b452e] shadow-[0_0.8rem_2rem_rgba(124,78,42,0.08)] backdrop-blur-md">
              恋爱法庭 · 拍桌结案
            </div>
          </div>

          <section className="mt-auto animate-surface-rise [animation-delay:220ms] [animation-fill-mode:both]">
            <article className="rounded-[1.85rem] border border-[#9e6a43]/10 bg-white/80 p-5 shadow-[0_1.3rem_3.2rem_rgba(120,72,34,0.14)] backdrop-blur-xl">
              <p className="text-[0.78rem] font-semibold tracking-[0.1em] text-[#8b6244]">
                狂暴终局
              </p>

              <h1 className="mt-3 max-w-[14rem] text-[1.58rem] font-semibold leading-[1.36] tracking-[-0.05em] text-[#4a2d1d] [text-wrap:balance]">
                {result.caseTitle}
              </h1>

              <p className="mt-4 text-[1.48rem] font-semibold leading-[1.48] tracking-[-0.05em] text-[#4a2217] [text-wrap:balance]">
                {result.verdict}
              </p>

              <blockquote className="mt-4 rounded-[1.25rem] bg-[#fff6ea] px-4 py-3 text-[0.92rem] leading-7 text-[#76533b]">
                {result.roastLine}
              </blockquote>

              <p className="mt-4 text-[0.92rem] leading-7 text-[#6e4b33]">
                {result.sentence}
              </p>
            </article>

            <div className="mt-4 rounded-[1.4rem] border border-[#9e6a43]/8 bg-white/56 p-2 backdrop-blur-md">
              <p className="px-3 py-2 text-center text-[0.84rem] leading-6 text-[#7a5941]">
                {FURIOUS_CLOSING_COPY.body}
              </p>

              <Link
                href="/closing"
                className="flex min-h-13 w-full items-center justify-center rounded-[1.08rem] bg-[linear-gradient(180deg,#6c4327_0%,#53321e_100%)] px-5 text-[1rem] font-semibold text-[#fffaf5] shadow-[0_0.9rem_1.8rem_rgba(95,56,25,0.22)]"
              >
                结束本案
              </Link>

              <Link
                href="/"
                className="mt-2 flex min-h-10 w-full items-center justify-center text-[0.92rem] font-semibold text-[#754c34]"
              >
                回去自己谈
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#fdf6ea] text-[#472919]">
      <CaseRecorder result={result} state={state} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,244,215,0.94),transparent_38%),linear-gradient(180deg,#fffdf9_0%,#fff7ed_44%,#fff0df_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0.42)_25%,rgba(255,248,236,0.08)_44%,rgba(255,243,223,0.62)_82%,rgba(255,243,223,0.96)_100%)]" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center">
        <div className="w-[min(118vw,34rem)] animate-surface-rise [animation-delay:200ms] [animation-fill-mode:both]">
          <img
            src="/9-16/敲击1.JPG"
            alt=""
            width={900}
            height={1600}
            className="h-auto w-full select-none object-contain drop-shadow-[0_1.6rem_2.8rem_rgba(98,58,24,0.18)]"
            loading="eager"
            decoding="async"
          />
        </div>
      </div>

      <div
        className="relative z-20 mx-auto flex min-h-dvh w-full max-w-[28rem] flex-col px-5"
        style={{
          paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))",
          paddingTop: "max(1.25rem, env(safe-area-inset-top))",
        }}
      >
        <div className="animate-surface-rise">
          <div className="inline-flex items-center rounded-full border border-[#8e6038]/10 bg-white/72 px-3.5 py-2 text-[0.8rem] font-semibold tracking-[0.02em] text-[#6b452e] shadow-[0_0.8rem_2rem_rgba(124,78,42,0.08)] backdrop-blur-md">
            恋爱法庭 · 本轮拍板
          </div>
        </div>

        <section className="animate-surface-rise pt-6 [animation-delay:120ms] [animation-fill-mode:both]">
          <h1 className="max-w-[16rem] text-[1.95rem] font-semibold leading-[1.34] tracking-[-0.05em] text-[#4a2d1d] [text-wrap:balance]">
            {result.caseTitle}
          </h1>
        </section>

        <section className="mt-auto animate-surface-rise [animation-delay:220ms] [animation-fill-mode:both]">
          <article className="rounded-[1.9rem] border border-[#9e6a43]/10 bg-white/76 p-5 shadow-[0_1.4rem_3.6rem_rgba(120,72,34,0.14)] backdrop-blur-xl">
            <p className="text-[0.8rem] font-semibold tracking-[0.1em] text-[#8b6244]">
              {result.caseType}
            </p>

            <div className="mt-4 grid gap-3">
              <div className="rounded-[1.3rem] bg-[#fff6ea] px-4 py-3">
                <p className="text-[0.78rem] font-semibold tracking-[0.08em] text-[#8b6244]">
                  本案离谱点
                </p>
                <div className="mt-2 space-y-2">
                  {result.focusPoints.map((point) => (
                    <p
                      key={point}
                      className="text-[0.92rem] leading-7 text-[#6f4a32]"
                    >
                      {point}
                    </p>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-[1.2rem] bg-[#fffaf3] px-4 py-3">
                  <p className="text-[0.76rem] font-semibold tracking-[0.08em] text-[#9a704f]">
                    原告这边的小毛病
                  </p>
                  <p className="mt-2 text-[0.88rem] leading-6 text-[#6f4a32]">
                    {result.plaintiffObservation}
                  </p>
                </div>
                <div className="rounded-[1.2rem] bg-[#fffaf3] px-4 py-3">
                  <p className="text-[0.76rem] font-semibold tracking-[0.08em] text-[#9a704f]">
                    被告这边的小毛病
                  </p>
                  <p className="mt-2 text-[0.88rem] leading-6 text-[#6f4a32]">
                    {result.defendantObservation}
                  </p>
                </div>
              </div>
            </div>

            <p
              className="mt-5 text-[1rem] leading-8 text-[#4c2f20]"
            >
              {result.verdict}
            </p>

            <blockquote className="mt-4 rounded-[1.35rem] bg-[#fff6ea] px-4 py-3 text-[0.95rem] leading-7 text-[#76533b]">
              {result.roastLine}
            </blockquote>

            <p className="mt-4 text-[0.94rem] leading-7 text-[#6e4b33]">
              {result.sentence}
            </p>

            {result.mode === "normal" && result.faultRatio ? (
              <div className="mt-5 rounded-[1.2rem] border border-[#e7d6bf] bg-[#fffaf3] px-4 py-3">
                <p className="text-[0.76rem] font-semibold tracking-[0.08em] text-[#8b6244]">
                  本轮上头值
                </p>
                <p className="mt-1 text-[0.9rem] text-[#6f4a32]">
                  原告 {result.faultRatio.plaintiff}% · 被告 {result.faultRatio.defendant}%
                </p>
                <div className="mt-3 overflow-hidden rounded-full bg-[#f2e3cf]">
                  <div className="flex h-3 w-full">
                    <div
                      className="bg-[linear-gradient(180deg,#d6b48d_0%,#c59569_100%)]"
                      style={{ width: plaintiffWidth }}
                    />
                    <div
                      className="bg-[linear-gradient(180deg,#8a5a38_0%,#6f4328_100%)]"
                      style={{ width: defendantWidth }}
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </article>

          <div className="mt-4 rounded-[1.4rem] border border-[#9e6a43]/8 bg-white/56 p-2 backdrop-blur-md">
            <Link
              href="/filing"
              className="flex min-h-14 w-full items-center justify-center rounded-[1.1rem] bg-[linear-gradient(180deg,#6c4327_0%,#53321e_100%)] px-5 text-[1rem] font-semibold text-[#fffaf5] shadow-[0_0.9rem_1.8rem_rgba(95,56,25,0.22)]"
            >
              {state.round >= 3 ? "再开一案" : "回去重说一遍"}
            </Link>

            <Link
              href="/filing"
              className="mt-2 flex min-h-10 w-full items-center justify-center text-[0.92rem] font-semibold text-[#754c34]"
            >
              重新写陈述
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
