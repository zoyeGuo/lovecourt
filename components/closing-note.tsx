import Link from "next/link";
import { FURIOUS_CLOSING_COPY } from "@/lib/closing-copy";

export function ClosingNote() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#fbf3e7] text-[#482b1c]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,248,231,0.94),transparent_36%),linear-gradient(180deg,#fffdf8_0%,#fbf4e8_46%,#f5e7d2_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.38)_24%,rgba(255,248,238,0.12)_42%,rgba(248,239,228,0.74)_84%,rgba(248,239,228,0.94)_100%)]" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center">
        <div className="w-[min(118vw,34rem)] animate-surface-rise [animation-delay:180ms] [animation-fill-mode:both]">
          <img
            src="/9-16/轻松.JPG"
            alt=""
            width={900}
            height={1600}
            className="h-auto w-full select-none object-contain opacity-[0.96]"
            loading="eager"
            decoding="async"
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
        <div className="animate-surface-rise">
          <div className="inline-flex items-center rounded-full border border-[#8e6038]/10 bg-white/72 px-3.5 py-2 text-[0.8rem] font-semibold tracking-[0.02em] text-[#6b452e] shadow-[0_0.8rem_2rem_rgba(124,78,42,0.08)] backdrop-blur-md">
            恋爱法庭 · 散庭寄语
          </div>
        </div>

        <section className="flex flex-1 items-center justify-center animate-surface-rise [animation-delay:180ms] [animation-fill-mode:both]">
          <article className="w-full rounded-[2rem] border border-[#9e6a43]/10 bg-white/76 px-6 py-7 text-center shadow-[0_1.4rem_3.5rem_rgba(120,72,34,0.14)] backdrop-blur-xl">
            <p className="text-[1.52rem] font-semibold leading-[1.7] tracking-[-0.05em] text-[#4a2d1d] [text-wrap:balance]">
              {FURIOUS_CLOSING_COPY.title}
            </p>

            <p className="mt-4 text-[0.98rem] leading-8 text-[#73503a] [text-wrap:balance]">
              {FURIOUS_CLOSING_COPY.body}
            </p>
          </article>
        </section>

        <div className="animate-surface-rise rounded-[1.4rem] border border-[#9e6a43]/8 bg-white/56 p-2 backdrop-blur-md [animation-delay:260ms] [animation-fill-mode:both]">
          <Link
            href="/"
            className="flex min-h-13 w-full items-center justify-center rounded-[1.08rem] bg-[linear-gradient(180deg,#6c4327_0%,#53321e_100%)] px-5 text-[1rem] font-semibold text-[#fffaf5] shadow-[0_0.9rem_1.8rem_rgba(95,56,25,0.22)]"
          >
            回到首页
          </Link>
        </div>
      </div>
    </main>
  );
}
