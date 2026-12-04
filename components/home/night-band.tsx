import Link from "next/link";
import { Eraser, FolderLock, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { Eyebrow } from "@/components/home/features";
import { Faq } from "@/components/home/faq";
import { faqItems, PRIVACY } from "@/lib/home-content";
import { btnPrimaryOnDark } from "@/components/home/styles";

const ICONS = [ShieldCheck, FolderLock, Eraser];

// Privacy, FAQ and the closing call to action share one dark sky that turns violet toward the bottom.
export function NightBand({ chartCount }: { chartCount: number }) {
  return (
    <div className="night-band text-white">
      <section className="mx-auto max-w-[1200px] px-5 pt-28 pb-16 sm:px-8 sm:pt-36">
        <Reveal className="flex flex-col gap-5">
          <Eyebrow light>{PRIVACY.eyebrow}</Eyebrow>
          <h2 className="text-[32px] leading-[1.3] font-bold tracking-[-0.02em] sm:text-[44px]">
            {PRIVACY.title.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </h2>
        </Reveal>
        <ul className="mt-14 grid gap-5 md:grid-cols-3">
          {PRIVACY.items.map((it, i) => {
            const Icon = ICONS[i];
            return (
              <Reveal as="li" key={it.title} delay={i * 80}>
                <div className="flex h-full flex-col gap-4 rounded-3xl border border-white/15 bg-white/[0.06] p-8 backdrop-blur-sm">
                  <Icon
                    size={28}
                    aria-hidden
                    className="text-[color:var(--violet-300)]"
                  />
                  <h3 className="text-[20px] leading-[1.4] font-bold">
                    {it.title}
                  </h3>
                  <p className="text-[15px] leading-[1.7] whitespace-pre-line text-white/70">
                    {it.desc}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1fr_1.5fr]">
          <Reveal className="flex flex-col gap-5">
            <Eyebrow light>FAQ</Eyebrow>
            <h2 className="text-[32px] leading-[1.3] font-bold tracking-[-0.02em] sm:text-[40px]">
              자주 묻는 질문
            </h2>
          </Reveal>
          <Faq items={faqItems(chartCount)} />
        </div>
      </section>

      <section className="mx-auto flex max-w-[1200px] flex-col items-center gap-6 px-5 pt-16 pb-40 text-center sm:px-8">
        <Reveal className="flex flex-col items-center gap-6">
          <h2 className="text-[34px] leading-[1.3] font-bold tracking-[-0.02em] sm:text-[48px]">
            지금 첫 차트를 만들어 보세요
          </h2>
          <p className="text-[17px] text-white/70">
            샘플 데이터로 1분 안에 체험할 수 있어요.
          </p>
          <Link href="/studio" className={btnPrimaryOnDark}>
            무료로 시작하기
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
