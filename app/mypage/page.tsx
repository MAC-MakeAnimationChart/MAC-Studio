import { pageMetadata } from "@/lib/seo";
import { PageShell } from "@/components/page/PageParts";
import { MyPage } from "@/components/page/MyPage";

export const metadata = pageMetadata("/mypage");

export default function MyPageRoute() {
  return (
    <PageShell footer={false}>
      <MyPage />
    </PageShell>
  );
}
