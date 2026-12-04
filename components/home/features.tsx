import Link from "next/link";
import { FolderOpen, MoonStar, MousePointerClick } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { FEATURES } from "@/lib/home-content";

const ICONS = [FolderOpen, MoonStar, MousePointerClick];

export function Eyebrow({
  children,
  light,
}: {
  children: string;
  light?: boolean;
}) {
  return (
    <span
      className={`text-[14px] font-semibold tracking-[0.02em] ${light ? "text-[color:var(--violet-300)]" : "text-[color:var(--violet-500)]"}`}
    >
      {children}
    </span>
  );
}

export function Features() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-32">
      <Reveal className="flex flex-col gap-4">
        <Eyebrow>{FEATURES.eyebrow}</Eyebrow>
        <h2 className="max-w-[640px] text-[32px] leading-[1.3] font-bold tracking-[-0.02em] sm:text-[40px]">
          {FEATURES.title}
        </h2>
      </Reveal>
      <ul className="mt-12 grid gap-5 md:grid-cols-3">
        {FEATURES.items.map((f, i) => {
          const Icon = ICONS[i];
          return (
            <Reveal as="li" key={f.title} delay={i * 80}>
              <div className="flex h-full flex-col gap-4 rounded-3xl bg-[var(--control-subtle)] p-8">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-[image:var(--gradient-brand)] text-white">
                  <Icon size={24} aria-hidden />
                </span>
                <h3 className="text-[20px] leading-[1.4] font-bold tracking-[-0.01em]">
                  {f.title}
                </h3>
                <p className="text-[15px] leading-[1.7] text-[color:var(--c-text-4a5272)]">
                  {f.desc}
                </p>
                <Link
                  href={f.link.href}
                  className="mt-auto pt-2 text-[15px] font-semibold text-[color:var(--violet-500)] hover:underline"
                >
                  {f.link.label} →
                </Link>
              </div>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
