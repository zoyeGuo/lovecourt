import type { DossierTypeKey } from "@/lib/dossier-taxonomy";

export type JudgementInput = {
  defendantStatements: string[];
  dossierTypeKey?: DossierTypeKey;
  plaintiffStatements: string[];
  round: number;
};

export type JudgementResult = {
  caseTitle: string;
  caseType: string;
  defendantObservation: string;
  dossierTypeKey: DossierTypeKey;
  faultRatio?: {
    defendant: number;
    plaintiff: number;
  };
  focusPoints: string[];
  mode: "furious" | "normal";
  plaintiffObservation: string;
  roastLine: string;
  round: number;
  rulingLabel: string;
  sentence: string;
  verdict: string;
};

type CaseType = Exclude<DossierTypeKey, "furious">;

type SideAnalysis = {
  score: number;
  tags: string[];
};

const PLAINTIFF_UNCLEAR_WORDS = ["没事", "算了", "随便", "都行", "你自己想"];
const ABSOLUTE_WORDS = ["每次", "从来", "根本", "永远", "总是"];
const DELAY_WORDS = ["回得慢", "回消息慢", "不回", "没回", "已读不回", "晾着", "消失"];
const DISMISSIVE_WORDS = ["只是", "就", "至于吗", "又不是", "你想太多", "小题大做"];
const TONE_WORDS = ["敷衍", "冷淡", "凶", "态度", "不耐烦", "阴阳怪气"];
const FORGET_WORDS = ["忘", "失约", "迟到", "放鸽子", "没记住"];
const COLD_WORDS = ["冷战", "不理", "不说话", "不回复", "挂电话"];
const APOLOGY_WORDS = [
  "抱歉",
  "对不起",
  "我错了",
  "以后",
  "下次",
  "补上",
  "解释",
  "说明",
];
const EMPATHY_WORDS = [
  "我理解",
  "我知道你会",
  "让你难过",
  "让你生气",
  "我能理解",
];
const BUSY_WORDS = ["开会", "加班", "在忙", "工作", "在路上", "手机没电"];

function normalizeText(input?: string) {
  return (input ?? "").replace(/\s+/g, "").trim();
}

function hasAny(text: string, words: string[]) {
  return words.some((word) => text.includes(word));
}

function countHits(text: string, words: string[]) {
  return words.reduce((total, word) => total + Number(text.includes(word)), 0);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function roundToNearestFive(value: number) {
  return Math.round(value / 5) * 5;
}

function aggregateStatements(statements: string[]) {
  return statements.map((statement) => normalizeText(statement)).filter(Boolean).join(" ");
}

function analyzePlaintiff(statement: string) {
  const tags: string[] = [];
  let score = 1;

  if (hasAny(statement, PLAINTIFF_UNCLEAR_WORDS)) {
    score += 2;
    tags.push("需求喜欢包进谜语");
  }

  if (hasAny(statement, ABSOLUTE_WORDS)) {
    score += 2;
    tags.push("气话容易一口气说满");
  }

  if (statement.includes("？") || statement.includes("?")) {
    score += 1;
    tags.push("已经有点审问式表达");
  }

  if (statement.length > 0 && statement.length < 20) {
    score += 1;
    tags.push("陈述有点像只说半句");
  }

  if (hasAny(statement, EMPATHY_WORDS)) {
    score = Math.max(0, score - 1);
    tags.push("还保留一点讲道理的意愿");
  }

  return {
    score,
    tags,
  } satisfies SideAnalysis;
}

function analyzeDefendant(
  defendantStatement: string,
  plaintiffStatement: string,
) {
  const tags: string[] = [];
  let score = 2;

  if (
    hasAny(plaintiffStatement, DELAY_WORDS) ||
    hasAny(defendantStatement, DELAY_WORDS)
  ) {
    score += 3;
    tags.push("解释总比事情晚到一步");
  }

  if (
    hasAny(plaintiffStatement, TONE_WORDS) ||
    hasAny(defendantStatement, DISMISSIVE_WORDS)
  ) {
    score += 3;
    tags.push("语气容易先伤人再补票");
  }

  if (
    hasAny(plaintiffStatement, FORGET_WORDS) ||
    hasAny(defendantStatement, FORGET_WORDS)
  ) {
    score += 2;
    tags.push("记性像临时请了假");
  }

  if (
    hasAny(plaintiffStatement, COLD_WORDS) ||
    hasAny(defendantStatement, COLD_WORDS)
  ) {
    score += 2;
    tags.push("很会把沟通拖成冷处理");
  }

  if (
    hasAny(defendantStatement, BUSY_WORDS) &&
    !hasAny(defendantStatement, APOLOGY_WORDS)
  ) {
    score += 1;
    tags.push("只汇报行程，不处理情绪");
  }

  if (defendantStatement.length > 0 && defendantStatement.length < 20) {
    score += 1;
    tags.push("解释努力程度也不算高");
  }

  if (hasAny(defendantStatement, APOLOGY_WORDS)) {
    score = Math.max(0, score - 2);
    tags.push("起码知道该补一句人话");
  }

  if (hasAny(defendantStatement, EMPATHY_WORDS)) {
    score = Math.max(0, score - 1);
    tags.push("终于开始学着共情");
  }

  return {
    score,
    tags,
  } satisfies SideAnalysis;
}

export function inferNormalDossierTypeKey(
  plaintiffStatement: string,
  defendantStatement: string,
): CaseType {
  const combined = `${plaintiffStatement}${defendantStatement}`;
  const candidates = [
    {
      type: "response_delay",
      hits: countHits(combined, DELAY_WORDS),
    },
    {
      type: "dismissive_tone",
      hits:
        countHits(combined, TONE_WORDS) +
        countHits(defendantStatement, DISMISSIVE_WORDS),
    },
    {
      type: "cold_handling",
      hits: countHits(combined, COLD_WORDS),
    },
    {
      type: "forgot_commitment",
      hits: countHits(combined, FORGET_WORDS),
    },
    {
      type: "communication_misread",
      hits:
        countHits(plaintiffStatement, PLAINTIFF_UNCLEAR_WORDS) +
        countHits(plaintiffStatement, ABSOLUTE_WORDS),
    },
  ] as const;

  const winner = [...candidates].sort((left, right) => right.hits - left.hits)[0];

  if (!winner || winner.hits === 0) {
    return "general";
  }

  return winner.type;
}

function buildCaseTitle(caseType: CaseType, round: number) {
  const titles: Record<CaseType, string> = {
    response_delay: "关于回复慢半拍把人等炸毛一案",
    dismissive_tone: "关于语气先冲出来人话还在路上一案",
    cold_handling: "关于沉默一开就像连续剧停更一案",
    forgot_commitment: "关于记性掉线引发小型地震一案",
    communication_misread: "关于“我没事”再次酿成误会一案",
    general: "关于一句话不肯说直引发连环别扭一案",
  };

  if (round >= 3 && caseType === "general") {
    return "关于同一件事被讲出第三版仍未结案一案";
  }

  return titles[caseType];
}

function buildCaseTypeLabel(caseType: CaseType, round: number) {
  const labels: Record<CaseType, string> = {
    response_delay: "回复延迟症",
    dismissive_tone: "语气先跑",
    cold_handling: "沉默拉扯",
    forgot_commitment: "记性掉线",
    communication_misread: "嘴硬误伤",
    general: "别扭拉满",
  };

  if (round >= 3 && caseType === "general") {
    return "耐心濒危";
  }

  return labels[caseType];
}

function buildRulingLabel(round: number) {
  if (round === 1) {
    return "第一轮吃瓜小结";
  }

  if (round === 2) {
    return "第二轮边看边摇头";
  }

  return "本庭最后这点总结";
}

function pickObservation(tags: string[], fallback: string) {
  return tags[0] ?? fallback;
}

function buildFocusPoints(caseType: CaseType, round: number) {
  const basePoints: Record<CaseType, string[]> = {
    response_delay: [
      "表面是回复慢，实际是解释每次都卡在对方脑补完之后才上线。",
      "一个等得冒烟，一个回得像系统延迟。",
    ],
    dismissive_tone: [
      "事情未必多大，语气先冲出去把人顶远了。",
      "你们都挺会回嘴，就是不太会把台阶顺手搭好。",
    ],
    cold_handling: [
      "沉默一上场，误会自然就开始自己长肉。",
      "一边假装没事，一边脑补加戏，这局不拧巴才奇怪。",
    ],
    forgot_commitment: [
      "忘的不是事，是那句“原来我没被放前面”。",
      "补救刚起步，情绪早就自己先跑三圈了。",
    ],
    communication_misread: [
      "“我没事”在本法庭依旧属于高风险废话，不算有效表达。",
      "一个嘴硬，一个真信，小事就这样被你们聊成了必答题。",
    ],
    general: [
      "双方都在说话，但重点都像故意打了马赛克。",
      "这案子越往后越像情侣版耐心闯关，不像真要解决事。",
    ],
  };

  const points = [...basePoints[caseType]];

  if (round === 2) {
    points.push("补充之后能看出来，你们上一轮都把最该交出来的那句台词藏了。");
  }

  if (round === 3) {
    points.push("同一件事说到第三版了，重点已经快从事实滑向互相上头。");
  }

  return points.slice(0, 3);
}

function buildVerdict(
  caseType: CaseType,
  plaintiffRatio: number,
  defendantRatio: number,
  round: number,
) {
  const defendantMain = defendantRatio >= 60;
  const balanced = Math.abs(defendantRatio - plaintiffRatio) <= 10;

  if (balanced) {
    if (round >= 3) {
      return "三轮看下来，本庭更想说的是：你们不是没感情，是都很会把一句人话憋成连续剧。";
    }

    return "本庭听完只想说，这本来是三句话能讲明的小事，硬是被你们聊成了谁都不肯先把台词说对的别扭局。";
  }

  if (defendantMain) {
    const defendantVerdicts: Record<CaseType, string> = {
      response_delay:
        "这轮本庭更想拍一下被告这边，因为解释来得实在像补发的彩蛋。",
      dismissive_tone:
        "这轮本庭更想拍一下被告这边，因为语气先冲出来了，体谅还堵在路上。",
      cold_handling:
        "这轮本庭更想拍一下被告这边，因为沉默这招确实很会把小事养成心结。",
      forgot_commitment:
        "这轮本庭更想拍一下被告这边，因为忘事不算最伤，忘了对方为什么会介意才更扎心。",
      communication_misread:
        "这轮本庭更想拍一下被告这边，因为你居然真的把“我没事”当真收下了。",
      general:
        "这轮本庭更想拍一下被告这边，因为这事没处理圆，态度也补得有点慢。",
    };

    if (round >= 3) {
      return `${defendantVerdicts[caseType]} 而且拖到第三轮，修复速度也确实慢得让本庭想拍桌。`;
    }

    return defendantVerdicts[caseType];
  }

  const plaintiffVerdicts: Record<CaseType, string> = {
    response_delay:
      "这轮本庭更想拍拍原告肩膀说一句：委屈是真的，但你也确实很会把等待感瞬间升级成案发现场。",
    dismissive_tone:
      "这轮本庭更想拍拍原告肩膀说一句：对方语气不行，但你情绪加码的手法也挺熟练。",
    cold_handling:
      "这轮本庭更想拍拍原告肩膀说一句：对方确实没靠近，但你也把沉默脑补成了加长版。",
    forgot_commitment:
      "这轮本庭更想拍拍原告肩膀说一句：对方有疏漏，但你后续追责也已经明显不是温柔提醒路线。",
    communication_misread:
      "这轮本庭更想拍拍原告肩膀说一句：你明明想被理解，却偏要把需求包进谜语里。",
    general:
      "这轮本庭更想拍拍原告肩膀说一句：委屈肯定有，但你表达起来也确实越来越像绕口令。",
  };

  if (round >= 3) {
    return `${plaintiffVerdicts[caseType]} 到第三轮还在绕，本庭也只能承认你真的很会把简单问题说成长剧情。`;
  }

  return plaintiffVerdicts[caseType];
}

function buildRoastLine(
  caseType: CaseType,
  plaintiffRatio: number,
  defendantRatio: number,
  round: number,
) {
  if (round >= 3) {
    return "三轮下来，一个还是不把话说清，一个还是不把人哄明，你们配合得像在给本庭做耐心压力测试。";
  }

  const defendantMain = defendantRatio >= plaintiffRatio;

  if (caseType === "communication_misread") {
    return "一个嘴上说没事，一个居然真敢信没事，配合得像在互做阅读理解。";
  }

  if (caseType === "response_delay") {
    return "一个等解释等到心凉，一个解释永远排在事情发生以后。";
  }

  if (caseType === "dismissive_tone") {
    return "你们不是在沟通，是在比谁先把语气用成凶器。";
  }

  if (caseType === "forgot_commitment") {
    return "一个记性漂移，一个情绪追责，配合得像在做情侣事故复盘。";
  }

  if (caseType === "cold_handling") {
    return "一个靠沉默硬撑，一个靠脑补加戏，谁都没打算先把人话讲完整。";
  }

  return defendantMain
    ? "一个不把话说早，一个不把情绪哄稳，这案子拖到现在并不冤。"
    : "一个情绪来得快，一个解释来得慢，谁都别急着把自己写成无辜。";
}

function buildSentence(
  caseType: CaseType,
  plaintiffRatio: number,
  defendantRatio: number,
  round: number,
) {
  if (round >= 3) {
    return "今晚任务很简单：一人一句核心需求，谁都不准再交第四版情绪旁白，也不准把“算了”当退场词。";
  }

  if (Math.abs(defendantRatio - plaintiffRatio) <= 10) {
    return "今晚和解任务：一人说事实，一人说需求，临时禁用“算了”“随便”“你自己想”。";
  }

  if (defendantRatio > plaintiffRatio) {
    const defendantSentences: Record<CaseType, string> = {
      response_delay:
        "本轮任务：被告先补一句像样解释，原告今晚禁止把这事剪成三集番外。",
      dismissive_tone:
        "本轮任务：被告先把语气撤回重说一次，原告只许说当前案情，不准夹带旧账。",
      cold_handling:
        "本轮任务：被告先主动开口把话说完，原告在对方说完前先别提前宣判。",
      forgot_commitment:
        "本轮任务：被告先补承诺和解释，原告可以保留白眼，但别无限循环追问。",
      communication_misread:
        "本轮任务：被告先补一句像样安抚，原告随后把需求说直，别再出谜语题。",
      general:
        "本轮任务：被告先交解释和补救，原告暂停发放“你应该懂”的隐形考卷。",
    };

    return defendantSentences[caseType];
  }

  const plaintiffSentences: Record<CaseType, string> = {
    response_delay:
      "本轮任务：原告先把需求说直，被告负责认真接住，别再让回复速度拍续集。",
    dismissive_tone:
      "本轮任务：原告先收一点火，被告把态度摆正，谁都别把对话说成互呛。",
    cold_handling:
      "本轮任务：原告先暂停脑内加戏，被告及时回到对话现场，谁都别继续装镇定。",
    forgot_commitment:
      "本轮任务：原告先停掉追责连播，被告补上记性和诚意，今晚把这单结了。",
    communication_misread:
      "本轮任务：原告以后想被哄就直说，被告先把话内音补齐，再谈话外音。",
    general:
      "本轮任务：原告先把委屈说成人话，被告听完先别反驳，今晚不准再聊成绕口令。",
  };

  return plaintiffSentences[caseType];
}

function buildFuriousResult(): JudgementResult {
  return {
    caseTitle: "关于把小摩擦续审成耐心灾难一案",
    caseType: "狂暴终局",
    defendantObservation: "解释速度仍然没快过情绪消耗",
    dossierTypeKey: "furious",
    focusPoints: [
      "本庭已连续听完三轮，新增内容不足以支撑继续正常审理。",
      "争点没有越聊越清，只有情绪越补越满。",
      "从这一刻起，问题已经不是谁更占理，而是你们还会不会好好说话。",
    ],
    mode: "furious",
    plaintiffObservation: "委屈已经快被说成连载专栏",
    roastLine: "本庭是来判小摩擦的，不是来陪你们把同一句委屈改写成第四版导演剪辑版。",
    round: 4,
    rulingLabel: "本庭拍桌了",
    sentence: "本庭先退庭。你们要么回去把人话讲完，要么就别再拿这点旧情绪无限续杯。",
    verdict: "能过过，不能过赶紧分。",
  };
}

export async function buildJudgement({
  defendantStatements,
  dossierTypeKey,
  plaintiffStatements,
  round,
}: JudgementInput): Promise<JudgementResult> {
  if (round > 3) {
    return buildFuriousResult();
  }

  const aggregatedPlaintiff = aggregateStatements(plaintiffStatements);
  const aggregatedDefendant = aggregateStatements(defendantStatements);
  const plaintiff = analyzePlaintiff(aggregatedPlaintiff);
  const defendant = analyzeDefendant(aggregatedDefendant, aggregatedPlaintiff);
  const caseType =
    dossierTypeKey && dossierTypeKey !== "furious"
      ? dossierTypeKey
      : inferNormalDossierTypeKey(aggregatedPlaintiff, aggregatedDefendant);
  const total = plaintiff.score + defendant.score + 8;
  const rawPlaintiffRatio = ((plaintiff.score + 4) / total) * 100;
  const plaintiffRatio = clamp(roundToNearestFive(rawPlaintiffRatio), 30, 70);
  const defendantRatio = 100 - plaintiffRatio;

  return {
    caseTitle: buildCaseTitle(caseType, round),
    caseType: buildCaseTypeLabel(caseType, round),
    defendantObservation: pickObservation(
      defendant.tags,
      "解释总慢半拍，安抚更慢半拍",
    ),
    dossierTypeKey: caseType,
    faultRatio: {
      defendant: defendantRatio,
      plaintiff: plaintiffRatio,
    },
    focusPoints: buildFocusPoints(caseType, round),
    mode: "normal",
    plaintiffObservation: pickObservation(
      plaintiff.tags,
      "委屈有，但表达还是太绕",
    ),
    roastLine: buildRoastLine(
      caseType,
      plaintiffRatio,
      defendantRatio,
      round,
    ),
    round,
    rulingLabel: buildRulingLabel(round),
    sentence: buildSentence(caseType, plaintiffRatio, defendantRatio, round),
    verdict: buildVerdict(caseType, plaintiffRatio, defendantRatio, round),
  };
}
