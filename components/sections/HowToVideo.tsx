import { StartTutorial } from "@/components/page/StartTutorial";
import { BlockTitle } from "@/components/page/PageParts";
import { Reveal } from "@/components/ui/Reveal";
import { usagePage } from "@/content/pages";

/**
 * HowToVideo — 이용 안내(/usage)의 '이용 방법 알아보기'와 같은 시연 화면을 홈에도 놓아요(12/11).
 * 히어로 → 스토리는 겹쳐서 이어지는 연출이라 둘 사이에 끼우지 않고, 스토리가 끝난 바로 뒤에 둬요.
 * 문구는 /usage와 같은 content/pages.ts 것을 그대로 써서 한 곳에서만 고쳐요.
 */
export function HowToVideo() {
  return (
    <section data-section="HowToVideo" data-header="light" className="relative bg-bg-primary py-(--split-gap)">
      <div className="container-layout">
        <BlockTitle lines={usagePage.howTo.title} />
        <Reveal className="mt-10">
          <StartTutorial inline />
        </Reveal>
      </div>
    </section>
  );
}
