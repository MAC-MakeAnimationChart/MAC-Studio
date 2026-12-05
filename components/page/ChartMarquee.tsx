import { TossChart } from "@/components/mock/TossChart";
import type { TossKind } from "@/lib/tossCharts";

/**
 * ChartMarquee — 로그인·회원가입 오른쪽 판(메모 145, 핀 'Web sign up' 영상 문법).
 * 가운데 한 줄로 흰 차트 카드가 아래에서 위로 천천히 끝없이 흘러가요. 위·아래 가장자리는 마스크로 반투명해져
 * 가운데 카드만 또렷해 보여요(레퍼런스의 '가운데만 불투명' 느낌을 JS 없이).
 * 같은 목록을 두 번 이어 붙이고(아래 여백 = 카드 간격 하나) -50%까지 옮겨 이음매 없이 돌아요. 움직임 줄이기 설정이면 멈춰요.
 * 카드 내용은 예시 차트(TossChart)만 — 후기·인물 카드는 지어낸 내용이 되어 넣지 않았어요.
 */
const KINDS: TossKind[] = ["bar", "line", "pie", "group", "area", "donut", "hbar", "dots"];

export function ChartMarquee() {
  const list = [...KINDS, ...KINDS];
  return (
    <div aria-hidden className="marquee-mask absolute inset-0 flex justify-center overflow-hidden">
      <div className="marquee-up flex w-(--auth-card-w) flex-col gap-(--auth-card-gap) pb-(--auth-card-gap)">
        {list.map((k, i) => (
          <div key={`${k}-${i}`} className="rounded-3xl bg-bg-primary px-6 py-6">
            <TossChart kind={k} className="w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
