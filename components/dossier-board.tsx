"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DossierListItem } from "@/components/dossier-list-item";
import {
  DOSSIER_STORAGE_KEY,
  DOSSIER_TYPE_DEFINITIONS,
  parseDossierRecords,
  SEEDED_DOSSIER_RECORDS,
  type DossierRecord,
} from "@/lib/dossier";

function buildPieBackground(records: DossierRecord[]) {
  if (records.length === 0) {
    return "conic-gradient(#ead9c4 0deg 360deg)";
  }

  let currentDegree = 0;
  const segments = DOSSIER_TYPE_DEFINITIONS.map((type) => {
    const count = records.filter((record) => record.typeKey === type.key).length;

    if (count === 0) {
      return null;
    }

    const nextDegree = currentDegree + (count / records.length) * 360;
    const segment = `${type.color} ${currentDegree}deg ${nextDegree}deg`;
    currentDegree = nextDegree;
    return segment;
  }).filter(Boolean);

  return `conic-gradient(${segments.join(", ")})`;
}

export function DossierBoard() {
  const [records, setRecords] = useState<DossierRecord[]>([]);

  useEffect(() => {
    const readRecords = () => {
      const parsed = parseDossierRecords(
        window.localStorage.getItem(DOSSIER_STORAGE_KEY),
      );

      if (parsed.length === 0) {
        window.localStorage.setItem(
          DOSSIER_STORAGE_KEY,
          JSON.stringify(SEEDED_DOSSIER_RECORDS),
        );
        setRecords(SEEDED_DOSSIER_RECORDS);
        return;
      }

      setRecords(parsed);
    };

    readRecords();
    window.addEventListener("storage", readRecords);

    return () => {
      window.removeEventListener("storage", readRecords);
    };
  }, []);

  const stats = useMemo(() => {
    const total = records.length;
    const typed = DOSSIER_TYPE_DEFINITIONS.map((type) => {
      const count = records.filter((record) => record.typeKey === type.key).length;
      return {
        ...type,
        count,
        ratio: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });
    const dominant = [...typed].sort((left, right) => right.count - left.count)[0];
    const furiousCount = typed.find((item) => item.key === "furious")?.count ?? 0;

    return {
      dominant,
      furiousCount,
      pieBackground: buildPieBackground(records),
      typed,
    };
  }, [records]);

  return (
    <main className="relative min-h-dvh overflow-x-hidden bg-[#fbf3e7] text-[#482b1c]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,248,231,0.94),transparent_36%),linear-gradient(180deg,#fffdf8_0%,#fbf4e8_46%,#f5e7d2_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.38)_24%,rgba(255,248,238,0.12)_42%,rgba(248,239,228,0.74)_84%,rgba(248,239,228,0.94)_100%)]" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center">
        <div className="w-[min(118vw,34rem)] animate-surface-rise [animation-delay:180ms] [animation-fill-mode:both]">
          <img
            src="/9-16/查阅卷宗.JPG"
            alt=""
            width={900}
            height={1600}
            className="h-auto w-full select-none object-contain opacity-[0.95]"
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
        <div className="flex items-center justify-between gap-3 animate-surface-rise">
          <div className="inline-flex items-center rounded-full border border-[#8e6038]/10 bg-white/72 px-3.5 py-2 text-[0.8rem] font-semibold tracking-[0.02em] text-[#6b452e] shadow-[0_0.8rem_2rem_rgba(124,78,42,0.08)] backdrop-blur-md">
            恋爱法庭 · 案卷系统
          </div>

          <Link
            href="/"
            className="inline-flex min-h-10 items-center justify-center rounded-full bg-white/76 px-4 text-[0.82rem] font-semibold text-[#754c34] shadow-[0_0.6rem_1.4rem_rgba(124,78,42,0.08)] backdrop-blur-md"
          >
            返回首页
          </Link>
        </div>

        <section className="animate-surface-rise pt-5 [animation-delay:120ms] [animation-fill-mode:both]">
          <h1 className="max-w-[15rem] text-[1.9rem] font-semibold leading-[1.34] tracking-[-0.05em] text-[#4a2d1d] [text-wrap:balance]">
            小摩擦归档之后，就能看见规律。
          </h1>
        </section>

        <section className="animate-surface-rise pt-5 [animation-delay:180ms] [animation-fill-mode:both]">
          <article className="rounded-[1.8rem] border border-[#9e6a43]/10 bg-white/76 p-5 shadow-[0_1.4rem_3.5rem_rgba(120,72,34,0.14)] backdrop-blur-xl">
            <p className="text-[0.78rem] font-semibold tracking-[0.1em] text-[#8b6244]">
              固定案件类型
            </p>
            <div className="mt-4 grid gap-3">
              {DOSSIER_TYPE_DEFINITIONS.map((type) => (
                <div
                  key={type.key}
                  className="rounded-[1.2rem] bg-[#fff8ef] px-4 py-3"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: type.color }}
                    />
                    <p className="text-[0.9rem] font-semibold text-[#5b3a28]">
                      {type.label}
                    </p>
                  </div>
                  <p className="mt-2 text-[0.84rem] leading-6 text-[#7b5a41]">
                    {type.description}
                  </p>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="animate-surface-rise pt-4 [animation-delay:220ms] [animation-fill-mode:both]">
          <article className="rounded-[1.8rem] border border-[#9e6a43]/10 bg-white/76 p-5 shadow-[0_1.4rem_3.5rem_rgba(120,72,34,0.14)] backdrop-blur-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.78rem] font-semibold tracking-[0.1em] text-[#8b6244]">
                  所有案卷分析
                </p>
                <p className="mt-2 text-[0.92rem] leading-7 text-[#6f4a32]">
                  已归档 {records.length} 件
                  {records.length > 0
                    ? `，最常见的是 ${stats.dominant.label}`
                    : "，先去开几次庭，这里才会开始长内容。"}
                </p>
              </div>
              <div className="shrink-0 rounded-[1rem] bg-[#fff6ea] px-3 py-2 text-right">
                <p className="text-[0.72rem] font-semibold tracking-[0.08em] text-[#9a704f]">
                  拍桌结案
                </p>
                <p className="mt-1 text-[1rem] font-semibold text-[#5f3925]">
                  {stats.furiousCount} 次
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-5">
              <div className="relative h-32 w-32 shrink-0">
                <div
                  className="h-full w-full rounded-full border border-white/70 shadow-[inset_0_0_0_1px_rgba(132,84,45,0.08)]"
                  style={{ background: stats.pieBackground }}
                />
                <div className="absolute inset-[22%] rounded-full bg-[#fffaf3] shadow-[0_0.6rem_1.2rem_rgba(124,78,42,0.08)]" />
              </div>

              <div className="grid flex-1 gap-2">
                {stats.typed
                  .filter((item) => item.count > 0 || records.length === 0)
                  .map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between rounded-[1rem] bg-[#fff8ef] px-3 py-2"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-[0.84rem] font-semibold text-[#66402b]">
                          {item.label}
                        </span>
                      </div>
                      <span className="text-[0.82rem] text-[#7b5a41]">
                        {records.length > 0 ? `${item.ratio}%` : "--"}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </article>
        </section>

        <section className="animate-surface-rise pt-4 [animation-delay:280ms] [animation-fill-mode:both]">
          <article className="rounded-[1.8rem] border border-[#9e6a43]/10 bg-white/76 p-5 shadow-[0_1.4rem_3.5rem_rgba(120,72,34,0.14)] backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[0.78rem] font-semibold tracking-[0.1em] text-[#8b6244]">
                已归档案件
              </p>
              <span className="text-[0.82rem] text-[#8b694f]">
                最新在前
              </span>
            </div>

            {records.length === 0 ? (
              <div className="mt-4 rounded-[1.25rem] bg-[#fff8ef] px-4 py-4">
                <p className="text-[0.92rem] leading-7 text-[#6f4a32]">
                  目前还没有收进案卷的案件。先去开一次庭，法庭就会开始替你们记档。
                </p>
                <Link
                  href="/filing"
                  className="mt-3 inline-flex min-h-10 items-center justify-center rounded-[0.95rem] bg-[linear-gradient(180deg,#6c4327_0%,#53321e_100%)] px-4 text-[0.92rem] font-semibold text-[#fffaf5]"
                >
                  去开庭
                </Link>
              </div>
            ) : (
              <div className="mt-4 grid gap-3">
                {records.map((record) => (
                  <DossierListItem key={record.id} record={record} />
                ))}
              </div>
            )}
          </article>
        </section>
      </div>
    </main>
  );
}
