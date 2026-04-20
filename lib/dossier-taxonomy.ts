export type DossierTypeKey =
  | "response_delay"
  | "dismissive_tone"
  | "cold_handling"
  | "forgot_commitment"
  | "communication_misread"
  | "general"
  | "furious";

export type DossierTypeDefinition = {
  color: string;
  description: string;
  key: DossierTypeKey;
  label: string;
};

export const DOSSIER_TYPE_DEFINITIONS: DossierTypeDefinition[] = [
  {
    key: "response_delay",
    label: "回复延迟症",
    description: "消息总慢半拍，解释总在脑补之后才上线。",
    color: "#d8b48f",
  },
  {
    key: "dismissive_tone",
    label: "语气先跑",
    description: "事情未必多大，语气先一步把人顶远了。",
    color: "#c48161",
  },
  {
    key: "cold_handling",
    label: "沉默拉扯",
    description: "一句不说，误会就自己开始长肉。",
    color: "#8f6a58",
  },
  {
    key: "forgot_commitment",
    label: "记性掉线",
    description: "忘的不是事，是那句“原来我没被放前面”。",
    color: "#d5a86b",
  },
  {
    key: "communication_misread",
    label: "嘴硬误伤",
    description: "“我没事”依旧不算有效表达。",
    color: "#c58f86",
  },
  {
    key: "general",
    label: "别扭拉满",
    description: "双方都在说话，但重点像故意打了马赛克。",
    color: "#b8a07f",
  },
  {
    key: "furious",
    label: "狂暴终局",
    description: "三轮还没讲明白，本庭直接拍桌收尾。",
    color: "#6d4127",
  },
];

const DOSSIER_TYPE_KEYS = DOSSIER_TYPE_DEFINITIONS.map(
  (definition) => definition.key,
);

export function isDossierTypeKey(value: unknown): value is DossierTypeKey {
  return (
    typeof value === "string" &&
    DOSSIER_TYPE_KEYS.includes(value as DossierTypeKey)
  );
}

export function getDossierTypeDefinition(typeKey: DossierTypeKey) {
  return DOSSIER_TYPE_DEFINITIONS.find((item) => item.key === typeKey)!;
}
