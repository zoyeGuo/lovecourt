import type { DossierTypeKey } from "@/lib/dossier-taxonomy";

export type QuestionTargetSide = "defendant" | "plaintiff";

export type JudgeQuestion = {
  id: string;
  question: string;
  reason: string;
  targetSide: QuestionTargetSide;
};

export type JudgeApiResponse = {
  caseTitle: string;
  conflictCore: string;
  currentView: string;
  dossierType: DossierTypeKey;
  dominantReason: string;
  dominantSide: "balanced" | QuestionTargetSide;
  focusPoints: string[];
  judgeMood: "calm" | "furious" | "weary";
  phase: "final_verdict" | "furious_end" | "questioning";
  questions: JudgeQuestion[];
  round: number;
};
