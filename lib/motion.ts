"use client";

import { transform, useTransform, type MotionValue } from "motion/react";

/**
 * 스크롤 진행도 → 값 매핑.
 * motion의 기본 useTransform(배열 형태)은 스크롤 타임라인으로 '하드웨어 가속'되면서
 * 고정(sticky) 섹션 안에서 진행도가 어긋나는 경우가 있어, 함수 형태로 감싸 JS에서 계산해요.
 */
export function useRange<T extends number | string>(p: MotionValue<number>, input: number[], output: T[]): MotionValue<T> {
  return useTransform(p, (v) => transform(v, input, output) as T);
}
