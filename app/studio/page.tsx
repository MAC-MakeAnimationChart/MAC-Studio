import { pageMetadata } from "@/lib/seo";
import type { ReactNode } from "react";
import { AppWindow, MediaPanel, MockCard, PageHero, PageShell, SplitList, SplitRow } from "@/components/page/PageParts";
import { EditorScreen, FoldersScreen } from "@/components/mock/AppScreens";
import { EditUI, PickUI, ReviewUI, UploadUI } from "@/components/mock/FeatureUIs";
import { Button } from "@/components/ui/Button";
import { studioPage as c } from "@/content/pages";

export const metadata = pageMetadata("/studio");

const SCREEN = { w: 1000, h: 650 };

/** 설명 행마다 오른쪽 그림 — 홈 기능 구간에서 쓰던 목업을 다 그려진 상태(t=1)로 */
const MEDIA: Record<string, ReactNode> = {
  upload: (
    <MediaPanel>
      <div className="w-full max-w-measure-sm">
        <UploadUI t={1} />
      </div>
    </MediaPanel>
  ),
  review: (
    <MediaPanel>
      <MockCard>
        <ReviewUI t={1} />
      </MockCard>
    </MediaPanel>
  ),
  pick: (
    <MediaPanel>
      <MockCard className="relative">
        <PickUI t={1} />
      </MockCard>
    </MediaPanel>
  ),
  edit: (
    <MediaPanel>
      <MockCard>
        <EditUI t={1} />
      </MockCard>
    </MediaPanel>
  ),
  folders: (
    <MediaPanel base={SCREEN}>
      <AppWindow>
        <FoldersScreen />
      </AppWindow>
    </MediaPanel>
  ),
  theme: (
    <MediaPanel base={SCREEN}>
      <AppWindow>
        <EditorScreen dark />
      </AppWindow>
    </MediaPanel>
  ),
};

export default function StudioPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow={c.eyebrow}
        title={c.title}
        actions={
          <>
            <Button href={c.primary.href} size="lg">
              {c.primary.label}
            </Button>
            <Button href={c.secondary.href} variant="subtle" size="lg">
              {c.secondary.label}
            </Button>
          </>
        }
        media={
          <MediaPanel tone="canvas" base={SCREEN} bleed>
            <AppWindow>
              <EditorScreen />
            </AppWindow>
          </MediaPanel>
        }
      />
      <SplitList>
        {c.rows.map((r) => (
          <SplitRow key={r.key} step={r.step} title={r.title} desc={r.desc} link={r.link} media={MEDIA[r.key]} />
        ))}
      </SplitList>
      {/* 메모 205: 마무리 띠 삭제 */}
    </PageShell>
  );
}
