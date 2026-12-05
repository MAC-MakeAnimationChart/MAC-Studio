import { pageMetadata } from "@/lib/seo";
import { BlockTitle, MediaPanel, PageHero, PageShell } from "@/components/page/PageParts";
import { ChartCatalog } from "@/components/page/ChartCatalog";
import { CHART_TRIO, ChartTrio } from "@/components/mock/ChartTrio";
import { Button } from "@/components/ui/Button";
import { chartsPage as c } from "@/content/pages";

export const metadata = pageMetadata("/charts");

export default function ChartsPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow={c.eyebrow}
        title={c.title}
        actions={
          <Button href={c.primary.href} size="lg">
            {c.primary.label}
          </Button>
        }
        media={
          <MediaPanel base={CHART_TRIO} fit={0.84}>
            <ChartTrio />
          </MediaPanel>
        }
      />

      {/* 전체 목록 */}
      <section data-section="ChartCatalog" className="container-layout pb-(--split-gap)">
        <BlockTitle lines={[c.listTitle]} className="mb-10" />
        <ChartCatalog />
      </section>

      {/* 메모 128: 마무리 띠 삭제 */}
    </PageShell>
  );
}
