"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

// One question open at a time. Answers stay in the HTML (collapsed with a grid-row transition), so search engines read them.
export function Faq({
  items,
  tone = "dark",
}: {
  items: { q: string; a: string }[];
  tone?: "dark" | "light";
}) {
  const light = tone === "light";
  const [open, setOpen] = useState(0);
  const base = useId();
  return (
    <ul
      className={`border-t ${light ? "border-[color:var(--c-border-e3e6f0)]" : "border-white/20"}`}
    >
      {items.map((it, k) => {
        const isOpen = open === k;
        const id = `${base}-${k}`;
        return (
          <li
            key={it.q}
            className={`border-b ${light ? "border-[color:var(--c-border-e3e6f0)]" : "border-white/20"}`}
          >
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(isOpen ? -1 : k)}
                className={`flex w-full items-center justify-between gap-6 py-6 text-left text-[18px] font-semibold ${light ? "text-[color:var(--c-text-0c1b4c)]" : "text-white"}`}
              >
                {it.q}
                <ChevronDown
                  size={20}
                  aria-hidden
                  className={`shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
            </h3>
            <div
              id={id}
              role="region"
              className={`grid transition-[grid-template-rows] duration-300 ease-[var(--ease-out-soft)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <p
                className={`overflow-hidden pr-10 text-[16px] leading-[1.7] ${light ? "text-[color:var(--c-text-4a5272)]" : "text-white/70"}`}
              >
                <span className="block pb-6 whitespace-pre-line">{it.a}</span>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
