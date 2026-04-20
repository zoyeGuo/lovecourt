import { NextResponse } from "next/server";
import { askJudgeWithMiniMax } from "@/lib/minimax-judge";

type JudgeRequestBody = {
  defendantStatements?: string[];
  plaintiffStatements?: string[];
  round?: number;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as JudgeRequestBody;
  const plaintiffStatements = Array.isArray(body.plaintiffStatements)
    ? body.plaintiffStatements.filter(Boolean)
    : [];
  const defendantStatements = Array.isArray(body.defendantStatements)
    ? body.defendantStatements.filter(Boolean)
    : [];
  const round =
    typeof body.round === "number" && body.round > 0 ? body.round : 1;

  if (plaintiffStatements.length === 0 || defendantStatements.length === 0) {
    return NextResponse.json(
      {
        error: "missing_statements",
        message: "原告和被告的陈述都需要提供。",
      },
      { status: 400 },
    );
  }

  const result = await askJudgeWithMiniMax({
    defendantStatements,
    plaintiffStatements,
    round,
  });

  return NextResponse.json(result);
}
