import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/page/PageParts";
import { Button } from "@/components/ui/Button";

// Shown for any address that does not exist. Next.js answers with a 404 status and keeps it out of
// search results. The links give visitors (and crawlers) a way back into the site.
export const metadata: Metadata = {
  title: "페이지를 찾을 수 없어요",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <PageShell>
      {/* PageHero tokens, centered */}
      <section className="page-top pb-(--split-gap)">
        <div className="container-layout flex flex-col items-center text-center">
          <p className="text-eyebrow text-text-brand">404</p>
          <h1 className="mt-5 text-display-md text-text-primary">
            페이지를 찾을 수 없어요
          </h1>
          <p className="mt-6 max-w-measure-md text-body-lg text-text-secondary">
            주소가 바뀌었거나 없어진 페이지예요. 아래에서 원하는 곳으로 이동해
            주세요.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-2">
            <Button href="/start" size="lg">
              시작하기
            </Button>
            <Button href="/" variant="subtle" size="lg">
              홈으로
            </Button>
          </div>
          <Link
            href="/guide/data"
            className="mt-6 text-body-sm font-semibold text-text-secondary hover:text-text-primary"
          >
            데이터 형식 안내
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
