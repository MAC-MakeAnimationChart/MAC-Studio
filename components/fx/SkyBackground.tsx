/**
 * SkyBackground — 개인정보 전환~푸터 뒤의 어두운 바탕 한 장(+ 입자감). 빛은 FluteGlow가 CTA 쪽에서 올려요.
 */
export function SkyBackground({ className = "absolute inset-0 -z-10" }: { className?: string }) {
  return (
    <div aria-hidden className={`sky pointer-events-none overflow-hidden ${className}`}>
      <span className="sky-grain absolute inset-0" />
    </div>
  );
}

/** FluteGlow — FAQ 끝 조금 위에서 시작해 푸터 끝까지 올라오는 빛(cosmos 1645114053 색). 세로 홈 줄무늬는 뺐어요(메모 107) — 색 그라데이션 + 입자감만. */
export function FluteGlow() {
  return (
    <div aria-hidden className="flutes pointer-events-none absolute inset-x-0 bottom-0 -top-(--glow-lead) -z-10">
      <span className="glow-fill absolute inset-0" />
      <span className="sky-grain sky-grain-strong absolute inset-0" />
    </div>
  );
}
