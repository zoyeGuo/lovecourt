"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { buildCaseQuery } from "@/lib/case-state";

type StepKey = "plaintiff" | "defendant";

const STEP_CONTENT: Record<
  StepKey,
  {
    badge: string;
    button: string;
    placeholder: string;
    title: string;
  }
> = {
  plaintiff: {
    badge: "原告先开麦",
    button: "轮到对方解释",
    placeholder: "例如：他说只是回消息慢一点，但我这边已经脑补到像被他挂起了一整天。",
    title: "让本法官看看，这回气在哪了",
  },
  defendant: {
    badge: "被告来补票",
    button: "都说完了，交给本庭",
    placeholder: "例如：我不是装死，当时真在开会，但我后来那句解释确实到得太晚了。",
    title: "行，你也说说，你那边怎么回事",
  },
};

export function FilingFlow() {
  const router = useRouter();
  const [step, setStep] = useState<StepKey>("plaintiff");
  const [plaintiff, setPlaintiff] = useState("");
  const [defendant, setDefendant] = useState("");

  const content = STEP_CONTENT[step];
  const currentValue = step === "plaintiff" ? plaintiff : defendant;

  const canContinue = useMemo(
    () => currentValue.trim().length >= 6,
    [currentValue],
  );

  const submitStep = () => {
    if (!canContinue) {
      return;
    }

    if (step === "plaintiff") {
      setStep("defendant");
      return;
    }

    const params = buildCaseQuery({
      defendantStatements: [defendant.trim()],
      plaintiffStatements: [plaintiff.trim()],
      round: 1,
    });

    router.push(`/hearing?${params.toString()}`);
  };

  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#fbf3e7] text-[#482b1c]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,248,231,0.94),transparent_36%),linear-gradient(180deg,#fffdf8_0%,#fbf4e8_46%,#f5e7d2_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.38)_24%,rgba(255,248,238,0.12)_42%,rgba(248,239,228,0.74)_84%,rgba(248,239,228,0.94)_100%)]" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center">
        <div className="w-[min(118vw,34rem)]">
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
          paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))",
          paddingTop: "max(1.25rem, env(safe-area-inset-top))",
        }}
      >
        <div className="animate-surface-rise">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#8f603b]/10 bg-white/72 px-3.5 py-2 text-[0.8rem] font-semibold tracking-[0.02em] text-[#6b452e] shadow-[0_0.8rem_2rem_rgba(124,78,42,0.08)] backdrop-blur-md">
            <span className="inline-flex gap-1.5">
              <span
                className={[
                  "h-2 w-2 rounded-full",
                  step === "plaintiff" ? "bg-[#7c4b2c]" : "bg-[#cfb398]",
                ].join(" ")}
              />
              <span
                className={[
                  "h-2 w-2 rounded-full",
                  step === "defendant" ? "bg-[#7c4b2c]" : "bg-[#cfb398]",
                ].join(" ")}
              />
            </span>
            <span>{content.badge}</span>
          </div>
        </div>

        <section className="animate-surface-rise pt-7 [animation-delay:140ms] [animation-fill-mode:both]">
          <h1 className="max-w-[15rem] text-[1.85rem] font-semibold leading-[1.38] tracking-[-0.04em] text-[#4a2d1d] [text-wrap:balance]">
            {content.title}
          </h1>
        </section>

        <section className="mt-auto animate-surface-rise [animation-delay:260ms] [animation-fill-mode:both]">
          <article className="rounded-[1.8rem] border border-[#9e6a43]/10 bg-white/74 p-4 shadow-[0_1.4rem_3.5rem_rgba(120,72,34,0.14)] backdrop-blur-xl">
            <label className="block">
              <span className="sr-only">{content.badge}</span>
              <textarea
                value={currentValue}
                onChange={(event) => {
                  const nextValue = event.target.value;

                  if (step === "plaintiff") {
                    setPlaintiff(nextValue);
                    return;
                  }

                  setDefendant(nextValue);
                }}
                placeholder={content.placeholder}
                className="min-h-40 w-full resize-none border-0 bg-transparent px-1 py-1 text-[1rem] leading-8 text-[#4f3223] outline-none placeholder:text-[#ad8b72]"
              />
            </label>

            <div className="mt-3 flex items-center justify-between px-1">
              <p className="text-[0.8rem] text-[#8b694f]">
                至少写 6 个字，别让本庭只看到一口气。
              </p>
              <span className="text-[0.8rem] font-medium text-[#8b694f]">
                {currentValue.trim().length} 字
              </span>
            </div>
          </article>

          <button
            type="button"
            onClick={submitStep}
            disabled={!canContinue}
            className="mt-4 flex min-h-14 w-full items-center justify-center rounded-[1.2rem] bg-[linear-gradient(180deg,#6c4327_0%,#53321e_100%)] px-5 text-[1rem] font-semibold text-[#fffaf5] shadow-[0_0.9rem_1.8rem_rgba(95,56,25,0.22)] transition disabled:cursor-not-allowed disabled:opacity-45"
          >
            {content.button}
          </button>
        </section>
      </div>
    </main>
  );
}
