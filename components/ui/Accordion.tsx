"use client";

import { useId, useState } from "react";
import { Icon } from "./Icon";

/**
 * Accordion — 질문 목록(한 번에 하나만 열려요). 홈 FAQ와 같은 동작, 밝은 바탕용.
 * 상태: 닫힘 / 열림(아이콘 180°) / Focus. 버튼은 aria-expanded, 답은 role=region.
 */
export function Accordion({ items, defaultOpen = 0 }: { items: readonly { q: string; a: string }[]; defaultOpen?: number }) {
  const [open, setOpen] = useState(defaultOpen);
  const base = useId();
  return (
    <ul className="border-t border-border-default">
      {items.map((it, k) => {
        const isOpen = open === k;
        const id = `${base}-${k}`;
        return (
          <li key={it.q} className="border-b border-border-default">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(isOpen ? -1 : k)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left text-title-sm font-semibold text-text-primary"
              >
                {it.q}
                <Icon name="chevronDown" size={20} className={`shrink-0 text-icon-secondary transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
              </button>
            </h3>
            <div id={id} role="region" className={`grid transition-[grid-template-rows] duration-300 ease-[var(--ease-out-soft)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <p className="overflow-hidden pr-10 text-body-md text-text-secondary">
                <span className="block whitespace-pre-line pb-6">{it.a}</span>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
