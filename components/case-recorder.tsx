"use client";

import { useEffect } from "react";
import type { CaseState } from "@/lib/case-state";
import {
  buildDossierRecord,
  DOSSIER_STORAGE_KEY,
  parseDossierRecords,
} from "@/lib/dossier";
import type { JudgementResult } from "@/lib/judgement";

type CaseRecorderProps = {
  result: JudgementResult;
  state: CaseState;
};

export function CaseRecorder({ result, state }: CaseRecorderProps) {
  useEffect(() => {
    const nextRecord = buildDossierRecord({ result, state });
    const existingRecords = parseDossierRecords(
      window.localStorage.getItem(DOSSIER_STORAGE_KEY),
    );
    const existingIndex = existingRecords.findIndex((item) => item.id === nextRecord.id);

    if (existingIndex >= 0) {
      existingRecords[existingIndex] = {
        ...existingRecords[existingIndex],
        ...nextRecord,
        createdAt: existingRecords[existingIndex].createdAt,
      };
    } else {
      existingRecords.unshift(nextRecord);
    }

    window.localStorage.setItem(
      DOSSIER_STORAGE_KEY,
      JSON.stringify(existingRecords.slice(0, 50)),
    );
  }, [result, state]);

  return null;
}
