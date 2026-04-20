import { isDossierTypeKey } from "@/lib/dossier-taxonomy";
import type { JudgeApiResponse, JudgeQuestion } from "@/lib/judge-protocol";
import { inferNormalDossierTypeKey } from "@/lib/judgement";

type JudgeCaseInput = {
  defendantStatements: string[];
  plaintiffStatements: string[];
  round: number;
};

type MiniMaxChoice = {
  message?: {
    content?: string | Array<{ text?: string; type?: string }>;
  };
};

type MiniMaxResponse = {
  choices?: MiniMaxChoice[];
};

const RISKY_QUESTION_SNIPPETS = [
  "你是真的",
  "心里门清",
  "不想戳破",
  "装傻",
  "装死",
  "故意伤害",
  "故意晾",
  "是不是根本",
  "是不是压根",
  "还爱不爱",
  "爱不爱",
  "有别人",
  "不想过",
  "赶紧分",
  "试探",
  "拿捏",
  "没良心",
];

function countQuestionPunctuation(text: string) {
  return (text.match(/[，,。？！?！]/g) ?? []).length;
}

function getMiniMaxConfig() {
  const apiKey =
    process.env.MINIMAX_API_KEY ??
    process.env.OPENAI_API_KEY ??
    process.env.MINIMAX_API_TOKEN;
  const baseUrl =
    process.env.MINIMAX_BASE_URL ?? process.env.OPENAI_BASE_URL ?? "https://api.minimax.io/v1";
  const model =
    process.env.MINIMAX_MODEL ?? process.env.OPENAI_MODEL ?? "MiniMax-M1";

  return {
    apiKey,
    baseUrl: baseUrl.replace(/\/$/, ""),
    model,
  };
}

function extractContent(response: MiniMaxResponse) {
  const content = response.choices?.[0]?.message?.content;

  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content.map((item) => item.text ?? "").join("");
  }

  return "";
}

function safeParseJson<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch {
    const match = text.match(/\{[\s\S]*\}/);

    if (!match) {
      return null;
    }

    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
}

function isRiskyQuestion(text?: string) {
  const normalized = (text ?? "").replace(/\s+/g, "").trim();

  if (!normalized) {
    return true;
  }

  if (RISKY_QUESTION_SNIPPETS.some((snippet) => normalized.includes(snippet))) {
    return true;
  }

  if (
    /你是.*还是.*/.test(normalized) &&
    /(没意识到|故意|不想|装|在乎|爱|伤害)/.test(normalized)
  ) {
    return true;
  }

  return false;
}

function isOverlongQuestion(text?: string) {
  const normalized = (text ?? "").replace(/\s+/g, "").trim();

  if (!normalized) {
    return true;
  }

  return normalized.length > 28 || countQuestionPunctuation(normalized) > 2;
}

function sanitizeQuestion(
  question: JudgeQuestion,
  index: number,
  fallbackQuestion?: JudgeQuestion,
): JudgeQuestion {
  const targetSide =
    question.targetSide === "defendant" || question.targetSide === "plaintiff"
      ? question.targetSide
      : fallbackQuestion?.targetSide ?? (index === 0 ? "defendant" : "plaintiff");
  const safeFallback = fallbackQuestion ?? {
    id: `q${index + 1}`,
    question:
      targetSide === "defendant"
        ? "你最该先说哪一句？"
        : "你最想让对方懂哪一下？",
    reason: "本庭觉得这里还有一根刺没拔出来。",
    targetSide,
  };
  const safeQuestion = question.question?.trim();
  const safeReason = question.reason?.trim();

  const withJudgeVoice = (text: string) => {
    if (/(本庭|本法官)/.test(text)) {
      return text;
    }

    return `本庭问：${text}`;
  };

  if (isRiskyQuestion(safeQuestion) || isOverlongQuestion(safeQuestion)) {
    return {
      ...safeFallback,
      question: withJudgeVoice(safeFallback.question),
    };
  }

  return {
    id: question.id?.trim() || safeFallback.id,
    question: withJudgeVoice(safeQuestion || safeFallback.question),
    reason: safeReason || safeFallback.reason,
    targetSide,
  };
}

function buildFallbackQuestions(input: JudgeCaseInput): JudgeApiResponse {
  const latestPlaintiff = input.plaintiffStatements.at(-1) ?? "";
  const latestDefendant = input.defendantStatements.at(-1) ?? "";
  const dossierType = inferNormalDossierTypeKey(
    input.plaintiffStatements.join(" "),
    input.defendantStatements.join(" "),
  );

  const hasPlaintiffUnclear = /(没事|算了|随便|你自己想)/.test(latestPlaintiff);
  const hasDefendantDelay = /(在忙|开会|没回|回得慢|解释)/.test(latestDefendant);

  const dominantSide = hasDefendantDelay
    ? "defendant"
    : hasPlaintiffUnclear
      ? "plaintiff"
      : "balanced";

  const orderedTargets: Array<"defendant" | "plaintiff"> =
    dominantSide === "plaintiff"
      ? ["plaintiff", "defendant"]
      : ["defendant", "plaintiff"];

  const questionSets: Record<
    1 | 2 | 3,
    Record<"defendant" | "plaintiff", JudgeQuestion>
  > = {
    1: {
      defendant: {
        id: "q_defendant_round_1",
        question: "你当时最该先说哪一句？",
        reason: "本庭先把这句迟到的人话捞出来。",
        targetSide: "defendant",
      },
      plaintiff: {
        id: "q_plaintiff_round_1",
        question: "你这回最气的是哪一下？",
        reason: "本庭先抓最让你炸毛的那个点，不看加长版。",
        targetSide: "plaintiff",
      },
    },
    2: {
      defendant: {
        id: "q_defendant_round_2",
        question: "后来你补过哪一步？",
        reason: "第二轮不查背景了，只看你有没有拿出点像样的补救。",
        targetSide: "defendant",
      },
      plaintiff: {
        id: "q_plaintiff_round_2",
        question: "你最想听到哪一句？",
        reason: "第二轮不继续盘委屈，本庭只想拿到正确台词。",
        targetSide: "plaintiff",
      },
    },
    3: {
      defendant: {
        id: "q_defendant_round_3",
        question: "现在你最该补哪一句？",
        reason: "第三轮本庭不收说明书了，只收一句顶用的人话。",
        targetSide: "defendant",
      },
      plaintiff: {
        id: "q_plaintiff_round_3",
        question: "今天翻篇要补哪个动作？",
        reason: "第三轮不叠情绪了，本庭只关心怎么收尾。",
        targetSide: "plaintiff",
      },
    },
  };

  const questionMap = questionSets[(input.round >= 3 ? 3 : input.round) as 1 | 2 | 3];

  return {
    caseTitle: "关于把一句话聊成误会一案",
    conflictCore: "双方都在表达情绪，但关键事实和真实需求还没完全说直。",
    currentView:
      dominantSide === "defendant"
        ? "本庭先戳被告这边，因为这句解释像还欠半拍。"
        : dominantSide === "plaintiff"
          ? "本庭先戳原告，因为你真正炸毛的点还包在话里。"
          : "你们俩都在省重点，本庭决定先一人戳一句。",
    dominantReason:
      dominantSide === "defendant"
        ? "被告这边那句该早点出现的人话，到现在还像没完全到场。"
        : dominantSide === "plaintiff"
          ? "原告这边的真实需求还躲在委屈后面不肯正脸出现。"
          : "双方都把最关键那句藏到了最后。",
    dossierType,
    dominantSide,
    focusPoints: [
      "这轮先不分胜负，先把最拧巴的那句翻出来。",
      "本庭的主线不是判死，是给你们找个能下台阶的说法。",
    ],
    judgeMood: input.round >= 3 ? "weary" : "calm",
    phase: input.round >= 3 ? "final_verdict" : "questioning",
    questions:
      input.round >= 3
        ? []
        : orderedTargets.map((target, index) =>
            sanitizeQuestion(questionMap[target], index),
          ),
    round: input.round,
  };
}

function normalizeModelResponse(
  raw: Partial<JudgeApiResponse> | null,
  fallback: JudgeApiResponse,
) {
  if (!raw) {
    return fallback;
  }

  const phase =
    raw.phase === "final_verdict" ||
    raw.phase === "furious_end" ||
    raw.phase === "questioning"
      ? raw.phase
      : fallback.phase;

  const questions =
    Array.isArray(raw.questions) && raw.questions.length > 0
      ? raw.questions.slice(0, 2).map((question, index) =>
          sanitizeQuestion(
            question as JudgeQuestion,
            index,
            fallback.questions[index],
          ),
        )
      : fallback.questions;

  return {
    caseTitle: raw.caseTitle?.trim() || fallback.caseTitle,
    conflictCore: raw.conflictCore?.trim() || fallback.conflictCore,
    currentView: raw.currentView?.trim() || fallback.currentView,
    dossierType: isDossierTypeKey(raw.dossierType)
      ? raw.dossierType
      : fallback.dossierType,
    dominantReason: raw.dominantReason?.trim() || fallback.dominantReason,
    dominantSide:
      raw.dominantSide === "plaintiff" ||
      raw.dominantSide === "defendant" ||
      raw.dominantSide === "balanced"
        ? raw.dominantSide
        : fallback.dominantSide,
    focusPoints:
      Array.isArray(raw.focusPoints) && raw.focusPoints.length > 0
        ? raw.focusPoints.slice(0, 3).map((item) => String(item).trim())
        : fallback.focusPoints,
    judgeMood:
      raw.judgeMood === "calm" ||
      raw.judgeMood === "weary" ||
      raw.judgeMood === "furious"
        ? raw.judgeMood
        : fallback.judgeMood,
    phase,
    questions,
    round: typeof raw.round === "number" ? raw.round : fallback.round,
  } satisfies JudgeApiResponse;
}

function buildPrompt(input: JudgeCaseInput) {
  return `
你是“恋爱法庭”的小狗法官。你的主线不是查明真相，也不是认真判责，而是把情侣的小摩擦翻译成一场有梗、有台阶、能让人稍微消气的互动。

规则：
1. 第一轮 round=1 时，必须返回 questioning，不能 final_verdict。
2. 第二轮 round=2 时，优先 questioning；只有在事实、动机、情绪诉求都已经清楚时，才允许 final_verdict。
3. 第三轮 round=3 时，如果仍有一个关键点没说清，可以 questioning；否则 final_verdict。
4. 如果是 questioning，必须返回两个问题，并且两个问题要分别问给不同的一方，一次只问一句。
5. round>1 时，问题必须基于前一轮新增回答继续往下问，不能只是把上一轮的问题换个说法重复一遍。
6. 如果某一方最新一轮陈述已经明显回答了“为什么没解释”“你到底想要什么”这类旧问题，就必须换一个新的未解决点。
7. 追问要有一点梗，像嘴贫但可爱的小狗法官，不要太像心理咨询师，也不要像客服问卷。
8. 问题的目标是把气氛拐松一点，让双方愿意继续说，而不是把谁问破防。
9. 每个 question 必须是一个短问题，只问一个点，最好控制在 8 到 22 个汉字之间，不要带长前情提要，不要一题里塞两个问题。
10. 问题要短、准、带一点轻吐槽，优先用“哪一下”“补了什么”“想听哪句”这种轻巧说法。
11. currentView、dominantReason、focusPoints 也要偏娱乐化表达，像本庭边翻卷宗边吐槽，不要写得像严肃案情分析。
11.1 所有问题和解释都要用“本庭 / 本法官”第一人称口吻，不要写“法官正在”“法官觉得”“法官先问”。
11.2 你还要顺手判断这案子该进哪一种固定案卷类型，必须从 dossierType 固定枚举里选一个，不准自造新类别。
12. 绝对禁止诛心式、逼供式、挑拨式提问。不要推定恶意，不要问“你是真的没意识到还是故意”“你还爱不爱”“你是不是根本不在乎”“是不是有别人”这类会直接让关系炸掉的问题。
13. 问题只能围绕具体行为、时间线、补救动作、真实需求，不能把对方的人品、爱意、动机当成审讯对象。
14. 整体上不是在真正断案，而是在用有趣的方式帮双方把话讲开。
15. 必须输出纯 JSON，不要 markdown，不要解释。

固定案卷类型枚举：
- "response_delay": 回复慢、解释晚、消息拖延
- "dismissive_tone": 语气冲、敷衍、轻飘飘把人顶住
- "cold_handling": 沉默、冷战、突然不理人
- "forgot_commitment": 忘事、失约、承诺掉线
- "communication_misread": “我没事”式嘴硬、需求说太绕
- "general": 上面都不完全像，但整体就是别扭拉满
- "furious": 只有 round>3 时才使用

输出 JSON 结构：
{
  "phase": "questioning" | "final_verdict",
  "round": ${input.round},
  "judgeMood": "calm" | "weary",
  "caseTitle": "字符串",
  "conflictCore": "一句话概括矛盾核心",
  "dossierType": "response_delay" | "dismissive_tone" | "cold_handling" | "forgot_commitment" | "communication_misread" | "general",
  "focusPoints": ["点1", "点2"],
  "dominantSide": "plaintiff" | "defendant" | "balanced",
  "dominantReason": "一句话说明为什么先问这边",
  "currentView": "一句本庭当前判断，不要下最终判决",
  "questions": [
    {
      "id": "q1",
      "targetSide": "plaintiff" | "defendant",
      "reason": "为什么要问这句",
      "question": "具体追问内容"
    },
    {
      "id": "q2",
      "targetSide": "plaintiff" | "defendant",
      "reason": "为什么要问这句",
      "question": "具体追问内容"
    }
  ]
}

当 phase=final_verdict 时，questions 返回空数组。

原告历轮陈述：
${input.plaintiffStatements.map((item, index) => `${index + 1}. ${item}`).join("\n")}

被告历轮陈述：
${input.defendantStatements.map((item, index) => `${index + 1}. ${item}`).join("\n")}
`.trim();
}

export async function askJudgeWithMiniMax(
  input: JudgeCaseInput,
): Promise<JudgeApiResponse> {
  if (input.round > 3) {
    return {
      caseTitle: "关于把小摩擦续问成耐心灾难一案",
      conflictCore: "三轮都没问明白，本庭决定停止正常追问。",
      currentView: "本庭耐心用尽，下一步只剩狂暴终局。",
      dossierType: "furious",
      dominantReason: "此案的信息缺口已经小于情绪消耗，不值得继续正常审理。",
      dominantSide: "balanced",
      focusPoints: [
        "已经连续三轮都没讲明白。",
        "现在更缺的不是第四轮问题，而是把人话讲完整的能力。",
      ],
      judgeMood: "furious",
      phase: "furious_end",
      questions: [],
      round: input.round,
    };
  }

  const fallback = buildFallbackQuestions(input);
  const config = getMiniMaxConfig();

  if (!config.apiKey) {
    return fallback;
  }

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          {
            role: "system",
            content:
              "你是恋爱法庭的小狗法官，所有口吻都用本庭第一人称。返回严格 JSON，不要 markdown，不要代码块。",
          },
          {
            role: "user",
            content: buildPrompt(input),
          },
        ],
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      return fallback;
    }

    const data = (await response.json()) as MiniMaxResponse;
    const content = extractContent(data);
    const parsed = safeParseJson<Partial<JudgeApiResponse>>(content);

    return normalizeModelResponse(parsed, fallback);
  } catch {
    return fallback;
  }
}
