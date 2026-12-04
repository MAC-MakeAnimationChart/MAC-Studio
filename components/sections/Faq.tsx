"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Eyebrow, SectionTitle } from "@/components/ui/Primitives";
import { faq } from "@/content/home";

/** Faq — 배경은 페이지의 SkyBackground(개인정보 전환~푸터 한 장). 한 번에 하나만 열려요. 문의 카드는 뺐어요(메모 71). */
export function Faq() {
  const [open, setOpen] = useState(0);
  const base = useId();
  return (
    <section
      data-section="Faq"
      data-header="dark"
      className="relative py-(--section-y-tight) text-text-on-inverse"
    >
      <div className="container-layout grid gap-12 md:grid-cols-[1fr_1.5fr]">
        <div className="flex flex-col">
          <Eyebrow tone="inverse">{faq.eyebrow}</Eyebrow>
          <SectionTitle lines={faq.title} tone="inverse" size="md" className="mt-5 font-semibold" />
        </div>

        <ul className="border-t border-white/20">
          {faq.items.map((it, k) => {
            const isOpen = open === k;
            const id = `${base}-${k}`;
            return (
              <li key={it.q} className="border-b border-white/20">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={id}
                    onClick={() => setOpen(isOpen ? -1 : k)}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left text-title-sm font-semibold text-text-on-inverse"
                  >
                    {it.q}
                    <Icon name="chevronDown" size={20} className={`shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                </h3>
                <div id={id} role="region" className={`grid transition-[grid-template-rows] duration-300 ease-[var(--ease-out-soft)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <p className="overflow-hidden pr-10 text-body-md text-text-on-inverse-muted">
                    <span className="block whitespace-pre-line pb-6">{it.a}</span>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
