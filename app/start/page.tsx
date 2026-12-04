import { pageMetadata } from "@/lib/seo";
import { PageShell } from "@/components/page/PageParts";
import { StartFlow } from "@/components/page/StartFlow";

export const metadata = pageMetadata("/start");

export default function StartPage() {
  return (
    <PageShell footer={false}>
      <StartFlow />
    </PageShell>
  );
}
