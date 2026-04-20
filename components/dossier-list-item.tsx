"use client";

import Link from "next/link";
import {
  getDossierTypeDefinition,
  type DossierRecord,
} from "@/lib/dossier";

function formatCaseTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "刚刚归档";
  }

  return new Intl.DateTimeFormat("zh-CN", {
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    month: "numeric",
  }).format(date);
}

type DossierListItemProps = {
  record: DossierRecord;
};

export function DossierListItem({ record }: DossierListItemProps) {
  const typeDefinition = getDossierTypeDefinition(record.typeKey);

  return (
    <Link
      href={`/dossier/${record.id}`}
      className="block rounded-[1.25rem] border border-white/80 bg-[#fff8ef] px-4 py-4 shadow-[0_0.9rem_1.8rem_rgba(124,78,42,0.05)] transition active:scale-[0.992]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: typeDefinition.color }}
            />
            <span className="text-[0.78rem] font-semibold text-[#68422d]">
              {record.typeLabel}
            </span>
          </span>

          {record.seeded ? (
            <span className="rounded-full bg-white/75 px-2.5 py-1 text-[0.72rem] font-semibold text-[#8b694f]">
              样例案卷
            </span>
          ) : null}
        </div>

        <span className="shrink-0 pt-1 text-[0.74rem] text-[#9a765b]">
          {record.seeded ? "已备档" : formatCaseTime(record.createdAt)}
        </span>
      </div>

      <h2 className="mt-3 text-[1.02rem] font-semibold leading-7 text-[#4a2d1d]">
        {record.caseTitle}
      </h2>
    </Link>
  );
}
