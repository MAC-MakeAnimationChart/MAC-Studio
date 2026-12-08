"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icon";

/**
 * Dropdown — 고르기 칸 + 펼침 메뉴(메모 189, TDS 드롭다운 문법). 편집 툴의 모든 고르기 칸에 써요.
 * Anatomy: 칸(회색 면 · 모서리 12 · 높이 44 · 값 + 아래 화살표) → 메뉴(흰 판 · 모서리 16 · 옅은 테두리, 항목 높이 44)
 *          → 항목(이름 · 고른 항목은 굵은 보라 + 오른쪽 체크, 가리키는 항목은 회색 면)
 * States: 기본 · hover(진한 회색 면) · 열림(화살표 뒤집힘) · focus(보라 2px) · 가리킴(키보드·마우스) · 고름
 * 접근성: button(aria-haspopup=listbox, aria-expanded) + listbox/option(aria-selected, aria-activedescendant).
 *         ↑↓로 옮기고 Enter·Space로 고르고, Esc·Tab·바깥 누르기·스크롤로 닫혀요. 닫히면 칸으로 포커스가 돌아와요.
 * 메뉴는 화면 위층(portal, --z-menu)에 그려서 스크롤 판에 잘리지 않고, 아래 자리가 모자라면 위로 펼쳐요.
 * 그림자 대신 테두리로 떠 있는 판을 구분해요(사용자: 그림자 싫어함).
 */
export type DropdownOption = { value: string | number; label: string };

/** placement: auto = 아래 자리가 모자라면 위로 / down = 늘 아래로(자리가 모자라면 화면을 그만큼 내려요, 메모 271) */
export function Dropdown({ value, options, onChange, label, placement = "auto" }: { value: string | number; options: DropdownOption[]; onChange: (v: string) => void; label: string; placement?: "auto" | "down" }) {
  const id = useId();
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const quietUntil = useRef(0); // 펼치려고 화면을 내린 직후의 스크롤은 닫기로 치지 않아요
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState<{ left: number; width: number; top?: number; bottom?: number; maxH: number } | null>(null);
  const current = options.find((o) => o.value === value);

  const place = () => {
    let r = btn.current?.getBoundingClientRect();
    if (!r) return;
    const want = Math.min(options.length * 44 + 12, 320);
    if (placement === "down" && window.innerHeight - r.bottom - 12 < want) {
      quietUntil.current = performance.now() + 250;
      window.scrollBy({ top: want - (window.innerHeight - r.bottom - 12) + 8, behavior: "instant" as ScrollBehavior });
      r = btn.current?.getBoundingClientRect() ?? r;
    }
    const below = window.innerHeight - r.bottom - 12;
    const above = r.top - 12;
    const up = placement !== "down" && below < want && above > below;
    setPos(up ? { left: r.left, width: r.width, bottom: window.innerHeight - r.top + 8, maxH: Math.min(320, above - 8) } : { left: r.left, width: r.width, top: r.bottom + 8, maxH: Math.min(320, below - 8) });
  };

  const show = () => {
    place();
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const close = (focus = true) => {
    setOpen(false);
    if (focus) btn.current?.focus();
  };
  const choose = (i: number) => {
    const o = options[i];
    if (o) onChange(String(o.value));
    close();
  };

  useLayoutEffect(() => {
    if (open) list.current?.focus();
  }, [open]);

  // 바깥 누르기 · 스크롤 · 창 크기 바뀜 → 닫기
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!list.current?.contains(t) && !btn.current?.contains(t)) close(false);
    };
    const onScroll = (e: Event) => {
      if (performance.now() < quietUntil.current) return;
      if (!list.current?.contains(e.target as Node)) close(false);
    };
    const onResize = () => close(false);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  // 가리키는 항목이 보이게
  useEffect(() => {
    if (open) document.getElementById(`${id}-o${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, open, id]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(options.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      close(false);
    }
  };

  return (
    <>
      <button
        ref={btn}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        // 고른 값(열 이름·시트 이름일 수 있어요)은 aria-label에 넣지 않아요: Clarity는 가린 영역에서도 aria-label을 그대로 보내요
        id={`${id}-btn`}
        aria-label={label}
        aria-labelledby={`${id}-btn ${id}-value`}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show();
          }
        }}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-md px-3.5 text-left text-body-md text-text-primary outline-none transition-colors focus-visible:ring-2 focus-visible:ring-violet-400 ${
          open ? "bg-(--color-canvas-strong)" : "bg-(--color-canvas) hover:bg-(--color-canvas-strong)"
        }`}
      >
        <span id={`${id}-value`} data-clarity-mask="True" className="min-w-0 truncate" title={current?.label}>
          {current?.label}
        </span>
        <Icon name="chevronDown" size={20} className={`shrink-0 text-icon-secondary ${open ? "rotate-180" : ""}`} />
      </button>
      {open &&
        pos &&
        createPortal(
          <ul
            ref={list}
            role="listbox"
            // body에 따로 그려서 바깥의 마스킹이 닿지 않아요
            data-clarity-mask="True"
            tabIndex={-1}
            aria-label={label}
            aria-activedescendant={`${id}-o${active}`}
            onKeyDown={onKey}
            className="menu-in fixed z-(--z-menu) overflow-y-auto rounded-lg border border-(--color-canvas-strong) bg-bg-primary p-1.5 outline-none"
            style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxH, transformOrigin: pos.top !== undefined ? "top" : "bottom" }}
          >
            {options.map((o, i) => {
              const on = o.value === value;
              return (
                <li
                  key={o.value}
                  id={`${id}-o${i}`}
                  role="option"
                  aria-selected={on}
                  title={o.label}
                  onPointerMove={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={`flex h-11 cursor-pointer items-center justify-between gap-3 rounded-md px-3 text-body-md ${i === active ? "bg-(--color-canvas)" : ""} ${on ? "font-semibold text-text-brand" : "text-text-primary"}`}
                >
                  <span className="min-w-0 truncate">{o.label}</span>
                  {on && <Icon name="checkCircle" size={20} className="shrink-0" />}
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </>
  );
}
