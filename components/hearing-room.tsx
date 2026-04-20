"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { buildCaseQuery } from "@/lib/case-state";
import type { JudgeApiResponse } from "@/lib/judge-protocol";
import { inferNormalDossierTypeKey } from "@/lib/judgement";

const furiousJudge = "/9-16/狂躁.JPG";
const gavelOne = "/9-16/敲击1.JPG";
const gavelTwo = "/9-16/敲击2.JPG";
const gavelThree = "/9-16/敲击3.JPG";
const relaxedJudge = "/9-16/轻松.JPG";
const relaxedBlinkJudge = "/9-16/闭眼.JPG";

const GAVEL_FRAMES = [gavelOne, gavelTwo, gavelThree, gavelTwo, gavelOne];
const GAVEL_TIMINGS = [0, 120, 220, 400, 580];

type HearingRoomProps = {
  defendantStatements: string[];
  plaintiffStatements: string[];
  round: number;
};

function useNaturalBlink(enabled: boolean) {
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setIsBlinking(false);
      return;
    }

    let cancelled = false;
    const timers: number[] = [];

    const queue = (callback: () => void, delay: number) => {
      const timer = window.setTimeout(() => {
        if (!cancelled) {
          callback();
        }
      }, delay);

      timers.push(timer);
    };

    const scheduleBlink = (delay: number) => {
      queue(() => {
        setIsBlinking(true);

        queue(() => {
          setIsBlinking(false);

          const shouldDoubleBlink = Math.random() > 0.64;

          if (shouldDoubleBlink) {
            queue(() => {
              setIsBlinking(true);

              queue(() => {
                setIsBlinking(false);
                scheduleBlink(2600 + Math.random() * 1700);
              }, 180);
            }, 120);

            return;
          }

          scheduleBlink(3000 + Math.random() * 2200);
        }, 220);
      }, delay);
    };

    scheduleBlink(950);

    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [enabled]);

  return isBlinking;
}

const ROUND_COPY = {
  1: {
    hint: "第一轮先别急着喊冤，本庭先看看是谁把一句话拧成了麻花。",
    lines: [
      "卷宗刚翻两页，已经闻到一点嘴硬和一点委屈。",
      "一个在生气，一个在省略重点，本庭先对着看。",
      "差不多了，最该戳的两句快挑出来了。",
    ],
  },
  2: {
    hint: "第二轮不是让你们重播上一集，是把刚才故意滑过去的那句补上。",
    lines: [
      "本庭重看上一轮回答，顺便看看谁还在打太极。",
      "新增内容已经记下，现在判断你们是快讲明白了，还是更会绕了。",
      "第二轮差不多理顺了，法槌准备再敲一下。",
    ],
  },
  3: {
    hint: "第三轮已经是本庭正常脾气下的最后一点耐心了。",
    lines: [
      "同一件事已经讲到第三版，本庭耳朵都快起茧了。",
      "现在要分辨的是新信息，还是旧情绪换个壳继续来。",
      "最后一次温和审理，马上敲槌。",
    ],
  },
  furious: {
    hint: "本庭已经被你们问到快拍桌，再往后就不保证温柔了。",
    lines: [
      "三轮过去还没讲明白，这案子已经从小摩擦演成耐心消耗战。",
      "本庭决定不再精修细抠，直接准备给终局答案。",
      "法槌马上替本庭说点不好听的。",
    ],
  },
} as const;

export function HearingRoom({
  defendantStatements,
  plaintiffStatements,
  round,
}: HearingRoomProps) {
  const router = useRouter();
  const [stageIndex, setStageIndex] = useState(0);
  const [isGaveling, setIsGaveling] = useState(false);
  const [gavelIndex, setGavelIndex] = useState(0);
  const [decision, setDecision] = useState<JudgeApiResponse | null>(null);
  const [transitionStarted, setTransitionStarted] = useState(false);
  const isFurious = round > 3;
  const blinkEnabled = !isFurious && !isGaveling;
  const isBlinking = useNaturalBlink(blinkEnabled);
  const phase = isFurious ? ROUND_COPY.furious : ROUND_COPY[round as 1 | 2 | 3];
  const displayLines = useMemo(
    () => (decision ? [...phase.lines, decision.currentView] : phase.lines),
    [decision, phase.lines],
  );
  const currentLine = displayLines[Math.min(stageIndex, displayLines.length - 1)];
  const canAdvanceLine = stageIndex < displayLines.length - 1;
  const canStartTransition = Boolean(decision) && !canAdvanceLine && !transitionStarted;

  const advanceScene = () => {
    if (isGaveling) {
      return;
    }

    if (canAdvanceLine) {
      setStageIndex((current) => current + 1);
      return;
    }

    if (canStartTransition) {
      setTransitionStarted(true);
    }
  };

  useEffect(() => {
    const frames = [
      relaxedJudge,
      relaxedBlinkJudge,
      furiousJudge,
      ...GAVEL_FRAMES,
    ];

    frames.forEach((frame) => {
      const image = new window.Image();
      image.src = encodeURI(frame);
    });
  }, []);

  useEffect(() => {
    let cancelled = false;

    const requestJudge = async () => {
      try {
        const response = await fetch("/api/judge", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            defendantStatements,
            plaintiffStatements,
            round,
          }),
        });

        if (!response.ok) {
          throw new Error("judge_request_failed");
        }

        const data = (await response.json()) as JudgeApiResponse;

        if (!cancelled) {
          setDecision(data);
        }
      } catch {
        if (!cancelled) {
          setDecision({
            caseTitle: "关于把一句话聊成误会一案",
            conflictCore: "模型临时没接上，但本庭不会因此让你们白来一趟。",
            currentView: "先别急着分锅，本庭先把最卡人的那两句捞出来。",
            dossierType: inferNormalDossierTypeKey(
              plaintiffStatements.join(" "),
              defendantStatements.join(" "),
            ),
            dominantReason: "兜底逻辑先顶上，不耽误本庭继续嘴贫。",
            dominantSide: "balanced",
            focusPoints: ["先各戳一句，看看谁还在把关键话藏着掖着。"],
            judgeMood: round >= 3 ? "weary" : "calm",
            phase: round >= 3 ? "final_verdict" : "questioning",
            questions: [
              {
                id: "q1",
                question:
                  "别再默认对方会读心了。你最想让对方立刻明白的那一句，到底是什么？",
                reason: "本庭先把藏在委屈后面的那句人话捞出来。",
                targetSide: "plaintiff",
              },
              {
                id: "q2",
                question:
                  "解释可以晚一点写作文，先说一句最该先给到对方的安抚，到底是什么？",
                reason: "本庭还没听见你最该抢先说的那句补票。",
                targetSide: "defendant",
              },
            ],
            round,
          });
        }
      }
    };

    requestJudge();

    return () => {
      cancelled = true;
    };
  }, [defendantStatements, plaintiffStatements, round]);

  useEffect(() => {
    if (!decision || !transitionStarted) {
      return;
    }

    const timers: number[] = [];

    const gavelStart = window.setTimeout(() => {
      setIsGaveling(true);
    }, decision.phase === "furious_end" ? 800 : 900);

    timers.push(gavelStart);

    const gavelTimers = GAVEL_TIMINGS.map((delay, index) =>
      window.setTimeout(() => {
        setGavelIndex(index);
      }, (decision.phase === "furious_end" ? 800 : 900) + delay),
    );

    timers.push(...gavelTimers);

    const routeTimer = window.setTimeout(() => {
      const caseParams = buildCaseQuery({
        defendantStatements,
        plaintiffStatements,
        round,
      });
      caseParams.set("dossier_type", decision.dossierType);

      if (decision.phase === "questioning" && decision.questions.length >= 2) {
        caseParams.set("case_title", decision.caseTitle);
        caseParams.set("current_view", decision.currentView);
        caseParams.set("conflict_core", decision.conflictCore);
        caseParams.set("q1_target", decision.questions[0].targetSide);
        caseParams.set("q1_question", decision.questions[0].question);
        caseParams.set("q1_reason", decision.questions[0].reason);
        caseParams.set("q2_target", decision.questions[1].targetSide);
        caseParams.set("q2_question", decision.questions[1].question);
        caseParams.set("q2_reason", decision.questions[1].reason);
        router.push(`/question?${caseParams.toString()}`);
        return;
      }

      router.push(`/verdict?${caseParams.toString()}`);
    }, decision.phase === "furious_end" ? 2100 : 2300);

    timers.push(routeTimer);

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [
    decision,
    defendantStatements,
    plaintiffStatements,
    round,
    router,
    transitionStarted,
  ]);

  const currentVisual = useMemo(() => {
    if (isGaveling) {
      return GAVEL_FRAMES[gavelIndex];
    }

    if (isFurious) {
      return furiousJudge;
    }

    return isBlinking ? relaxedBlinkJudge : relaxedJudge;
  }, [gavelIndex, isBlinking, isFurious, isGaveling]);

  return (
    <main
      className="relative min-h-dvh overflow-hidden bg-[#fff8ed] text-[#472919]"
      onClick={advanceScene}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,242,210,0.94),transparent_38%),linear-gradient(180deg,#fffdf9_0%,#fff8ed_44%,#fff1df_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0.45)_24%,rgba(255,248,236,0.08)_44%,rgba(255,243,223,0.62)_78%,rgba(255,243,223,0.95)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 z-0 h-[26rem] bg-[radial-gradient(circle_at_center_bottom,rgba(208,134,73,0.18),transparent_62%)]" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center">
        <div
          className={[
            "relative w-[min(118vw,34rem)] animate-surface-rise [animation-delay:220ms] [animation-fill-mode:both]",
            isGaveling ? "motion-safe:animate-court-rattle" : "",
          ].join(" ")}
        >
          <div className="absolute inset-x-0 top-[13%] z-20 flex justify-center px-4">
            <div className="w-[min(74vw,16.25rem)] animate-surface-rise [animation-delay:140ms] [animation-fill-mode:both]">
              <div className="relative rounded-[1.35rem] border border-[#a06b42]/12 bg-white/84 px-3 py-3.5 text-center shadow-[0_1.3rem_3rem_rgba(121,72,33,0.12)] backdrop-blur-md">
                <p className="text-[0.92rem] font-semibold leading-6 tracking-[-0.02em] text-[#4a2d1d] [text-wrap:balance]">
                  {currentLine}
                </p>
                <span className="absolute left-1/2 top-full h-3 w-3 -translate-x-1/2 -translate-y-[0.3rem] rotate-45 border-b border-r border-[#a06b42]/12 bg-white/84" />
              </div>
            </div>
          </div>

          <div
            className={[
              "motion-reduce:animate-none",
              isGaveling ? "" : "animate-breathe-gentle",
            ].join(" ")}
          >
            <img
              key={currentVisual}
              src={currentVisual}
              alt="正在审理案件的小狗法官"
              width={900}
              height={1600}
              className="h-auto w-full select-none object-contain drop-shadow-[0_1.4rem_2.8rem_rgba(102,59,24,0.18)]"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div
        className="relative z-20 mx-auto flex min-h-dvh w-full max-w-[28rem] flex-col px-5"
        style={{
          paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))",
          paddingTop: "max(1.25rem, env(safe-area-inset-top))",
        }}
      >
        <section className="relative mt-auto pb-1">
          <div className="animate-surface-rise [animation-delay:260ms] [animation-fill-mode:both]">
            <p className="mx-auto max-w-[21rem] rounded-full border border-[#a06b42]/10 bg-white/58 px-4 py-2 text-center text-[0.8rem] leading-6 text-[#78563e]/82 backdrop-blur-sm">
              {isGaveling
                ? "法槌已经敲下，先听本庭把这一轮说完。"
                : canAdvanceLine
                  ? "轻触任意处，继续听本庭碎碎念。"
                  : decision
                    ? decision.phase === "questioning"
                      ? "轻触任意处，进入这一轮追问。"
                      : decision.phase === "final_verdict"
                        ? "轻触任意处，听本庭收个尾。"
                        : "轻触任意处，听本庭拍桌。"
                    : "本庭还在翻卷宗，再等下一句自己冒出来。"}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
