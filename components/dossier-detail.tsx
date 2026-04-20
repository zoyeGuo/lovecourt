"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  DOSSIER_STORAGE_KEY,
  getDossierTypeDefinition,
  parseDossierRecords,
  SEEDED_DOSSIER_RECORDS,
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

type DossierDetailProps = {
  dossierId: string;
};

export function DossierDetail({ dossierId }: DossierDetailProps) {
  const [records, setRecords] = useState<DossierRecord[]>([]);

  useEffect(() => {
    const parsed = parseDossierRecords(window.localStorage.getItem(DOSSIER_STORAGE_KEY));

    if (parsed.length === 0) {
      window.localStorage.setItem(
        DOSSIER_STORAGE_KEY,
        JSON.stringify(SEEDED_DOSSIER_RECORDS),
      );
      setRecords(SEEDED_DOSSIER_RECORDS);
      return;
    }

    setRecords(parsed);
  }, []);

  const record = useMemo(
    () => records.find((item) => item.id === dossierId) ?? null,
    [dossierId, records],
  );

  const ratioLabel =
    typeof record?.plaintiffRatio === "number" &&
    typeof record?.defendantRatio === "number"
      ? `原告 ${record.plaintiffRatio}% · 被告 ${record.defendantRatio}%`
      : null;

  if (!record) {
    return (
      <main className="relative min-h-dvh overflow-hidden bg-[#fbf3e7] text-[#482b1c]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,248,231,0.94),transparent_36%),linear-gradient(180deg,#fffdf8_0%,#fbf4e8_46%,#f5e7d2_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center">
          <div className="w-[min(118vw,34rem)] opacity-[0.92]">
            <img
              src="/9-16/查阅卷宗.JPG"
              alt=""
              width={900}
              height={1600}
              className="h-auto w-full select-none object-contain"
            />
          </div>
        </div>

        <div
          className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[28rem] flex-col px-5"
          style={{
            paddingBottom: "max(1.2rem, env(safe-area-inset-bottom))",
            paddingTop: "max(1.1rem, env(safe-area-inset-top))",
          }}
        >
          <div className="inline-flex items-center rounded-full border border-[#8e6038]/10 bg-white/72 px-3.5 py-2 text-[0.8rem] font-semibold tracking-[0.02em] text-[#6b452e] shadow-[0_0.8rem_2rem_rgba(124,78,42,0.08)] backdrop-blur-md">
            恋爱法庭 · 查无此卷
          </div>

          <section className="mt-auto rounded-[1.8rem] border border-[#9e6a43]/10 bg-white/80 p-5 shadow-[0_1.4rem_3.5rem_rgba(120,72,34,0.14)] backdrop-blur-xl">
            <h1 className="text-[1.5rem] font-semibold leading-[1.35] tracking-[-0.04em] text-[#4a2d1d]">
              这份案卷暂时没翻到。
            </h1>
            <p className="mt-3 text-[0.94rem] leading-7 text-[#6f4a32]">
              可能是你刚换了浏览器，或者这份案卷还没收进本地卷宗柜。
            </p>
            <Link
              href="/dossier"
              className="mt-5 flex min-h-12 w-full items-center justify-center rounded-[1.08rem] bg-[linear-gradient(180deg,#6c4327_0%,#53321e_100%)] px-5 text-[0.98rem] font-semibold text-[#fffaf5] shadow-[0_0.9rem_1.8rem_rgba(95,56,25,0.22)]"
            >
              回案卷总览
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const typeDefinition = getDossierTypeDefinition(record.typeKey);

  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#fbf3e7] text-[#482b1c]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,248,231,0.94),transparent_36%),linear-gradient(180deg,#fffdf8_0%,#fbf4e8_46%,#f5e7d2_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.38)_24%,rgba(255,248,238,0.12)_42%,rgba(248,239,228,0.74)_84%,rgba(248,239,228,0.94)_100%)]" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center">
        <div className="w-[min(118vw,34rem)] opacity-[0.95]">
          <img
            src="/9-16/查阅卷宗.JPG"
            alt=""
            width={900}
            height={1600}
            className="h-auto w-full select-none object-contain"
            loading="eager"
            decoding="async"
          />
        </div>
      </div>

      <div
        className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[28rem] flex-col px-5 pb-8"
        style={{
          paddingTop: "max(1.1rem, env(safe-area-inset-top))",
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-full border border-[#8e6038]/10 bg-white/72 px-3.5 py-2 text-[0.8rem] font-semibold tracking-[0.02em] text-[#6b452e] shadow-[0_0.8rem_2rem_rgba(124,78,42,0.08)] backdrop-blur-md">
            恋爱法庭 · 案卷详情
          </div>

          <Link
            href="/dossier"
            className="inline-flex min-h-10 items-center justify-center rounded-full bg-white/76 px-4 text-[0.82rem] font-semibold text-[#754c34] shadow-[0_0.6rem_1.4rem_rgba(124,78,42,0.08)] backdrop-blur-md"
          >
            回总览
          </Link>
        </div>

        <section className="pt-5">
          <h1 className="max-w-[16rem] text-[1.8rem] font-semibold leading-[1.34] tracking-[-0.05em] text-[#4a2d1d] [text-wrap:balance]">
            {record.caseTitle}
          </h1>
        </section>

        <section className="mt-auto space-y-4">
          <article className="rounded-[1.8rem] border border-[#9e6a43]/10 bg-white/80 p-5 shadow-[0_1.4rem_3.5rem_rgba(120,72,34,0.14)] backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#fff8ef] px-3 py-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: typeDefinition.color }}
                />
                <span className="text-[0.82rem] font-semibold text-[#68422d]">
                  {record.typeLabel}
                </span>
              </div>

              <span className="text-[0.78rem] text-[#8b694f]">
                {record.seeded ? "样例案卷" : formatCaseTime(record.createdAt)}
              </span>
            </div>

            <p className="mt-4 text-[0.98rem] leading-8 text-[#4c2f20]">
              {record.focusPoint}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-[1.2rem] bg-[#fff8ef] px-4 py-3">
                <p className="text-[0.76rem] font-semibold tracking-[0.08em] text-[#9a704f]">
                  原告这边
                </p>
                <p className="mt-2 text-[0.88rem] leading-6 text-[#6f4a32]">
                  {record.plaintiffObservation}
                </p>
                <p className="mt-2 text-[0.8rem] leading-6 text-[#8a684d]">
                  {record.plaintiffPreview}
                </p>
              </div>

              <div className="rounded-[1.2rem] bg-[#fff8ef] px-4 py-3">
                <p className="text-[0.76rem] font-semibold tracking-[0.08em] text-[#9a704f]">
                  被告这边
                </p>
                <p className="mt-2 text-[0.88rem] leading-6 text-[#6f4a32]">
                  {record.defendantObservation}
                </p>
                <p className="mt-2 text-[0.8rem] leading-6 text-[#8a684d]">
                  {record.defendantPreview}
                </p>
              </div>
            </div>

            <blockquote className="mt-4 rounded-[1.2rem] bg-[#fff6ea] px-4 py-3 text-[0.92rem] leading-7 text-[#73503a]">
              {record.verdict}
            </blockquote>

            <p className="mt-4 text-[0.9rem] leading-7 text-[#6f4a32]">
              {record.roastLine}
            </p>

            <p className="mt-3 text-[0.9rem] leading-7 text-[#7c5a40]">
              {record.sentence}
            </p>

            {ratioLabel ? (
              <div className="mt-4 rounded-[1.2rem] border border-[#e7d6bf] bg-[#fffaf3] px-4 py-3">
                <p className="text-[0.76rem] font-semibold tracking-[0.08em] text-[#8b6244]">
                  本轮上头值
                </p>
                <p className="mt-1 text-[0.88rem] text-[#6f4a32]">
                  {ratioLabel}
                </p>
              </div>
            ) : null}
          </article>
        </section>
      </div>
    </main>
  );
}
