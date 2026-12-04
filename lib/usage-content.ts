// Usage page copy (design handoff content/pages.ts usagePage). The numbers come from lib/limits.ts;
// the 300 / 600 DPI split is the one in components/export-menu.tsx (GUEST_MAX_DPI).
import {
  FREE_UPLOAD_MB,
  MEMBER_STORAGE_MB,
  MEMBER_UPLOAD_MB,
} from "@/lib/limits";

export const usageContent = (chartCount: number) => ({
  eyebrow: "Guide",
  title: ["비회원도 회원도", "무료로 차트를 만들어요"],
  plans: [
    { key: "guest", name: "비회원", price: "무료" },
    { key: "member", name: "Studio 회원", price: "무료" },
  ],
  free: [
    {
      title: `차트 ${chartCount}종 만들기`,
      desc: "막대 · 선 · 원형 · 폭포 등",
    },
    { title: "이미지 다운로드", desc: "JPG·PNG·TIFF" },
    { title: "데이터 다운로드", desc: "CSV 파일" },
    {
      title: "브라우저에서 파일 처리",
      desc: "올린 파일은 서버로 보내지 않아요",
    },
  ],
  compareTitle: ["가입하면", "이렇게 달라져요"],
  rowHead: "구분",
  rows: [
    {
      key: "upload",
      label: "파일 업로드 용량",
      guest: `최대 ${FREE_UPLOAD_MB}MB`,
      member: `최대 ${MEMBER_UPLOAD_MB}MB`,
    },
    {
      key: "dpi",
      label: "다운로드 해상도",
      guest: "최대 300 DPI",
      member: "최대 600 DPI",
    },
    {
      key: "save",
      label: "차트 저장",
      guest: "저장할 수 없어요",
      member: `${MEMBER_STORAGE_MB}MB까지 저장하고 다시 편집`,
    },
  ],
  cta: {
    guest: { label: "바로 시작하기", href: "/studio" },
    member: { label: "무료로 가입하기", href: "/signup" },
    current: "이용 중",
  },
  faqTitle: ["이용 관련", "자주 묻는 질문"],
  faq: [
    {
      q: "무료로 이용할 수 있나요?",
      a: "네, MAC Studio는 무료예요.\n회원가입 없이도 차트를 만들고 다운로드할 수 있어요.",
    },
    {
      q: "회원가입하면 어떤 기능을 이용할 수 있나요?",
      a: `더 큰 파일을 올리고, 더 높은 해상도로 차트를 다운로드할 수 있어요.\n${MEMBER_STORAGE_MB}MB의 저장 공간이 제공되며, 저장한 차트는 언제든 다시 편집할 수 있어요.`,
    },
    {
      q: "비회원으로 만든 차트를 저장할 수 있나요?",
      a: "비회원은 차트를 저장할 수 없어요.\n편집 화면에서 저장을 누른 뒤 로그인하거나 가입하면, 만들던 차트가 마이페이지에 저장돼요.",
    },
    {
      q: "업로드한 데이터는 서버에 저장되나요?",
      a: "아니요. 업로드한 파일은 서버로 전송하지 않고 브라우저에서 처리해요.\n저장한 데이터셋과 차트는 지금 사용 중인 브라우저에 보관돼요.",
    },
  ],
});
