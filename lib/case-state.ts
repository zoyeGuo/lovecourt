import { isDossierTypeKey, type DossierTypeKey } from "@/lib/dossier-taxonomy";

export type SearchParamValue = string | string[] | undefined;

export type CaseSearchParams = Record<string, SearchParamValue>;

export type CaseState = {
  defendantStatements: string[];
  dossierType?: DossierTypeKey;
  plaintiffStatements: string[];
  round: number;
};

function toArray(value: SearchParamValue) {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === "string" && value.length > 0) {
    return [value];
  }

  return [];
}

function toSingle(value: SearchParamValue) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export function parseCaseState(searchParams?: CaseSearchParams): CaseState {
  const plaintiffStatements = toArray(searchParams?.plaintiff)
    .map((item) => item.trim())
    .filter(Boolean);
  const defendantStatements = toArray(searchParams?.defendant)
    .map((item) => item.trim())
    .filter(Boolean);
  const inferredRound = Math.max(
    plaintiffStatements.length,
    defendantStatements.length,
    1,
  );
  const requestedRound = Number.parseInt(toSingle(searchParams?.round) ?? "", 10);
  const requestedDossierType = toSingle(searchParams?.dossier_type);
  const round =
    Number.isFinite(requestedRound) && requestedRound > 0
      ? requestedRound
      : inferredRound;

  return {
    defendantStatements,
    dossierType: isDossierTypeKey(requestedDossierType)
      ? requestedDossierType
      : undefined,
    plaintiffStatements,
    round,
  };
}

export function buildCaseQuery({
  defendantStatements,
  dossierType,
  plaintiffStatements,
  round,
}: CaseState) {
  const params = new URLSearchParams();

  plaintiffStatements.forEach((statement) => {
    params.append("plaintiff", statement);
  });

  defendantStatements.forEach((statement) => {
    params.append("defendant", statement);
  });

  params.set("round", String(round));

  if (dossierType) {
    params.set("dossier_type", dossierType);
  }

  return params;
}
