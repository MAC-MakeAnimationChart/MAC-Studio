"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Icon } from "./Icon";

/**
 * TextField — 글자 입력 칸(Primitive). 라벨은 항상 보이게(자리표시 글자만으로 안내하지 않아요).
 * 높이 48(--control-lg) · 모서리 12 · 테두리 border-default → hover border-strong → focus violet-500(2px 효과)
 * 오류: 테두리 status-error + 아래 오류 문장(aria-describedby로 읽혀요)
 * end: 칸 오른쪽 안에 붙는 버튼 자리(비밀번호 보기 등) — 있으면 글자가 버튼 밑으로 들어가지 않게 오른쪽 여백을 넓혀요.
 */
export function TextField({
  id,
  label,
  error,
  className = "",
  end,
  ...input
}: { id: string; label: string; error?: string; className?: string; end?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  const errId = `${id}-error`;
  return (
    <div className={className}>
      <label htmlFor={id} className="text-body-sm font-medium text-text-primary">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          className={`block h-(--control-lg) w-full rounded-md border bg-bg-primary text-body-md text-text-primary transition-[border-color,box-shadow] duration-200 placeholder:text-text-tertiary focus:outline-none focus:ring-1 ${end ? "pl-4 pr-14" : "px-4"} ${
            error ? "border-status-error focus:border-status-error focus:ring-status-error" : "border-border-default hover:border-border-strong focus:border-violet-500 focus:ring-violet-500"
          }`}
          {...input}
        />
        {end && <div className="absolute inset-y-0 right-1 flex items-center">{end}</div>}
      </div>
      {error && (
        <p id={errId} className="mt-2 text-body-sm text-status-error">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * PasswordField — 비밀번호 칸(TextField 변형). 오른쪽 눈 아이콘 버튼으로 입력한 글자를 보이기 · 숨기기.
 *  - 버튼 40×40(--control-nav) · 아이콘 20 icon-secondary → hover icon-primary · 포커스 링 violet-400
 *  - 이름: 숨김 상태 '비밀번호 보기' / 보임 상태 '비밀번호 숨기기'(aria-label · title), 눌린 상태는 aria-pressed
 *  - 버튼을 눌러도 칸의 포커스 · 커서 위치가 그대로예요(mousedown 기본 동작 막음)
 */
export function PasswordField({ showLabel, hideLabel, ...props }: Parameters<typeof TextField>[0] & { showLabel: string; hideLabel: string }) {
  const [shown, setShown] = useState(false);
  return (
    <TextField
      {...props}
      type={shown ? "text" : "password"}
      end={
        <button
          type="button"
          aria-label={shown ? hideLabel : showLabel}
          title={shown ? hideLabel : showLabel}
          aria-pressed={shown}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setShown((v) => !v)}
          className="flex size-(--control-nav) items-center justify-center rounded-sm text-icon-secondary transition-colors hover:text-icon-primary focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <Icon name={shown ? "eyeOff" : "eye"} size={20} />
        </button>
      }
    />
  );
}
