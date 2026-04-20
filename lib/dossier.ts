import type { CaseState } from "@/lib/case-state";
import {
  DOSSIER_TYPE_DEFINITIONS,
  getDossierTypeDefinition,
  type DossierTypeDefinition,
  type DossierTypeKey,
} from "@/lib/dossier-taxonomy";
import type { JudgementResult } from "@/lib/judgement";

export const DOSSIER_STORAGE_KEY = "love-court-dossiers-v1";
export { DOSSIER_TYPE_DEFINITIONS, getDossierTypeDefinition };
export type { DossierTypeDefinition, DossierTypeKey };

export type DossierRecord = {
  caseTitle: string;
  createdAt: string;
  defendantObservation: string;
  defendantPreview: string;
  defendantRatio?: number;
  focusPoint: string;
  id: string;
  mode: "furious" | "normal";
  plaintiffObservation: string;
  plaintiffPreview: string;
  plaintiffRatio?: number;
  roastLine: string;
  round: number;
  sentence: string;
  seeded?: boolean;
  typeKey: DossierTypeKey;
  typeLabel: string;
  verdict: string;
};

const CASE_TYPE_LABEL_TO_KEY: Record<string, DossierTypeKey> = {
  回复延迟症: "response_delay",
  语气先跑: "dismissive_tone",
  沉默拉扯: "cold_handling",
  记性掉线: "forgot_commitment",
  嘴硬误伤: "communication_misread",
  别扭拉满: "general",
  耐心濒危: "general",
  狂暴终局: "furious",
};

function trimPreview(text?: string, maxLength = 34) {
  const normalized = (text ?? "").replace(/\s+/g, " ").trim();

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength)}…`;
}

function createStableHash(text: string) {
  let hash = 0;

  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  }

  return hash.toString(36);
}

export function getDossierTypeKey(
  result: Pick<JudgementResult, "caseType" | "dossierTypeKey" | "mode">,
) {
  if (result.dossierTypeKey) {
    return result.dossierTypeKey;
  }

  if (result.mode === "furious") {
    return "furious";
  }

  return CASE_TYPE_LABEL_TO_KEY[result.caseType] ?? "general";
}

export function buildDossierRecord({
  result,
  state,
}: {
  result: JudgementResult;
  state: CaseState;
}): DossierRecord {
  const typeKey = result.dossierTypeKey ?? state.dossierType ?? getDossierTypeKey(result);
  const typeDefinition = getDossierTypeDefinition(typeKey);
  const fingerprintSource = JSON.stringify({
    caseTitle: result.caseTitle,
    caseType: result.caseType,
    defendantStatements: state.defendantStatements,
    dossierTypeKey: typeKey,
    mode: result.mode,
    plaintiffStatements: state.plaintiffStatements,
    round: state.round,
    verdict: result.verdict,
  });

  return {
    caseTitle: result.caseTitle,
    createdAt: new Date().toISOString(),
    defendantObservation: result.defendantObservation,
    defendantPreview: trimPreview(state.defendantStatements[0]),
    defendantRatio: result.faultRatio?.defendant,
    focusPoint: result.focusPoints[0] ?? result.sentence,
    id: createStableHash(fingerprintSource),
    mode: result.mode,
    plaintiffObservation: result.plaintiffObservation,
    plaintiffPreview: trimPreview(state.plaintiffStatements[0]),
    plaintiffRatio: result.faultRatio?.plaintiff,
    roastLine: result.roastLine,
    round: result.round,
    sentence: result.sentence,
    typeKey,
    typeLabel: typeDefinition.label,
    verdict: result.verdict,
  };
}

function isDossierRecord(value: unknown): value is DossierRecord {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Partial<DossierRecord>;

  return (
    typeof record.id === "string" &&
    typeof record.caseTitle === "string" &&
    typeof record.typeKey === "string" &&
    typeof record.typeLabel === "string" &&
    typeof record.createdAt === "string" &&
    typeof record.verdict === "string"
  );
}

function buildSeedRecord(record: Omit<DossierRecord, "typeLabel">) {
  return {
    ...record,
    typeLabel: getDossierTypeDefinition(record.typeKey).label,
  } satisfies DossierRecord;
}

export const SEEDED_DOSSIER_RECORDS: DossierRecord[] = [
  buildSeedRecord({
    caseTitle: "关于晚回三小时还只发一个表情一案",
    createdAt: "2026-04-19T11:40:00.000Z",
    defendantObservation: "解释像补发彩蛋，来得慢还偏短",
    defendantPreview: "我在开会，看到的时候已经很晚了，就先回了个表情。",
    defendantRatio: 65,
    focusPoint: "慢回本身不一定致命，慢回之后还装自然就很致命。",
    id: "seed-response-delay",
    mode: "normal",
    plaintiffObservation: "委屈是真的，但也已经开始自动脑补续集",
    plaintiffPreview: "我发照片给他，他三个小时后只回了个狗头。",
    plaintiffRatio: 35,
    roastLine: "一个回得慢，一个气得快，这案子像延迟高到爆红的对话框。",
    round: 2,
    sentence: "本庭建议以后先回一句像样人话，再补工作背景，别让对方先补脑内剧情。",
    seeded: true,
    typeKey: "response_delay",
    verdict: "本庭暂认：这锅大头在迟到的解释，不在那张照片。",
  }),
  buildSeedRecord({
    caseTitle: "关于一句“至于吗”把气氛拍碎一案",
    createdAt: "2026-04-18T20:10:00.000Z",
    defendantObservation: "语气先出手，台阶后来才想起来搭",
    defendantPreview: "我就顺口说了句至于吗，没想到她直接炸了。",
    defendantRatio: 60,
    focusPoint: "不是事情本身太大，是语气先把小事拱成了硬碰硬。",
    id: "seed-dismissive-tone",
    mode: "normal",
    plaintiffObservation: "情绪接球速度很快，降温速度明显一般",
    plaintiffPreview: "他说我小题大做，我一下子就不想讲了。",
    plaintiffRatio: 40,
    roastLine: "一句“至于吗”下去，后面再解释都像在补办礼貌。",
    round: 1,
    sentence: "先把那句冲口而出的刺收回去，再谈到底谁更上头。",
    seeded: true,
    typeKey: "dismissive_tone",
    verdict: "本庭暂认：语气比案情先出事，所以这卷归到“语气先跑”。",
  }),
  buildSeedRecord({
    caseTitle: "关于吵完直接蒸发半天一案",
    createdAt: "2026-04-17T22:30:00.000Z",
    defendantObservation: "很会消失，也很会让误会自己长肉",
    defendantPreview: "我不是故意冷战，就是想先自己缓缓。",
    defendantRatio: 55,
    focusPoint: "沉默一拉长，剩下的就全靠对方脑补接力。",
    id: "seed-cold-handling",
    mode: "normal",
    plaintiffObservation: "委屈攒得很快，脑内旁白也没闲着",
    plaintiffPreview: "他吵完就不理人，半天像人间蒸发。",
    plaintiffRatio: 45,
    roastLine: "一个退场太快，一个补戏太快，谁都没给误会留刹车。",
    round: 2,
    sentence: "以后要静一静可以直说，别把“我先缓缓”演成“你自己猜吧”。",
    seeded: true,
    typeKey: "cold_handling",
    verdict: "本庭暂认：这卷重点不在谁先沉默，而在谁把沉默拖成了气氛黑洞。",
  }),
  buildSeedRecord({
    caseTitle: "关于答应接人最后忘在脑后一案",
    createdAt: "2026-04-16T18:20:00.000Z",
    defendantObservation: "记性临时掉线，补救启动也偏慢",
    defendantPreview: "我是真的忙忘了，不是故意让她等。",
    defendantRatio: 70,
    focusPoint: "忘的表面是接人，扎心的其实是“我没被放前面”。",
    id: "seed-forgot-commitment",
    mode: "normal",
    plaintiffObservation: "追责时已经不只是提醒，更像情绪复盘",
    plaintiffPreview: "他说来接我，结果我在楼下吹了二十分钟风。",
    plaintiffRatio: 30,
    roastLine: "一个记性掉线，一个委屈立刻联网，这锅确实跑不掉。",
    round: 1,
    sentence: "补救时别只说“我忘了”，顺手把诚意和后续安排一起补上。",
    seeded: true,
    typeKey: "forgot_commitment",
    verdict: "本庭暂认：本案收进“记性掉线”，因为忘事比迟到更先点燃情绪。",
  }),
  buildSeedRecord({
    caseTitle: "关于“我没事”再次翻车一案",
    createdAt: "2026-04-15T21:15:00.000Z",
    defendantObservation: "真把谜语当正常回复收下了",
    defendantPreview: "她都说没事了，我就以为真的过去了。",
    defendantRatio: 50,
    focusPoint: "“我没事”在本庭依旧不算有效表达，也不算有效接收。",
    id: "seed-communication-misread",
    mode: "normal",
    plaintiffObservation: "想被哄，但把需求塞进了谜语盒里",
    plaintiffPreview: "我说了没事，但其实就是想让他多问一句。",
    plaintiffRatio: 50,
    roastLine: "一个出谜语，一个真作答，这题做崩不能只怪阅卷人。",
    round: 2,
    sentence: "以后想被懂就说直一点，想接住对方也别把“没事”当大结局。",
    seeded: true,
    typeKey: "communication_misread",
    verdict: "本庭暂认：这卷典型属于“嘴硬误伤”，双方都参与了误会共建。",
  }),
  buildSeedRecord({
    caseTitle: "关于都在讲话却像隔空猜题一案",
    createdAt: "2026-04-14T20:00:00.000Z",
    defendantObservation: "解释有，但重点总从指缝里溜走",
    defendantPreview: "我已经说了很多，但她还是觉得我没说重点。",
    defendantRatio: 55,
    focusPoint: "双方都有话，但最关键那句像商量好了一起省略。",
    id: "seed-general",
    mode: "normal",
    plaintiffObservation: "委屈够真，就是表达越来越像绕口令",
    plaintiffPreview: "我说了一堆，他还是没懂我到底在气什么。",
    plaintiffRatio: 45,
    roastLine: "你们不是没沟通，是沟通得像两边都把重点打了码。",
    round: 3,
    sentence: "下一次别先拼词藻，先把那句最要命的人话丢出来。",
    seeded: true,
    typeKey: "general",
    verdict: "本庭暂认：这卷不归某一条具体罪名，就归“别扭拉满”。",
  }),
  buildSeedRecord({
    caseTitle: "关于同一件事讲到第四版终于拍桌一案",
    createdAt: "2026-04-13T23:10:00.000Z",
    defendantObservation: "解释速度没快过情绪消耗",
    defendantPreview: "我已经解释第三次了，怎么还是不对。",
    focusPoint: "本庭听到第四轮时，新增事实已经少于新增火气。",
    id: "seed-furious",
    mode: "furious",
    plaintiffObservation: "委屈已经快被讲成连续剧长评",
    plaintiffPreview: "我已经说第三遍了，他还是抓不到重点。",
    roastLine: "本庭是来判小摩擦的，不是来陪你们拍恋爱纪实长片。",
    round: 4,
    sentence: "到这一步先别继续加时，把人话讲完比继续追问更顶用。",
    seeded: true,
    typeKey: "furious",
    verdict: "能过过，不能过赶紧分。",
  }),
];

export function parseDossierRecords(raw: string | null) {
  if (!raw) {
    return [] as DossierRecord[];
  }

  try {
    const parsed = JSON.parse(raw) as unknown;

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter(isDossierRecord)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  } catch {
    return [];
  }
}
