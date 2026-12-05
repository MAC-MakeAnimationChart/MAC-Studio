# EH_TODO — 사람이 해야 하는 일 / 입력이 필요한 일

> 마지막 정리: 2026-12-05
> AI가 대신 할 수 없거나, **정책·수치·문구·계정·도메인처럼 사람이 정해야 하는 것**만 모았습니다.
> 개발 작업 목록(AI에게 시킬 일)은 [TODO.md](TODO.md), 검색엔진 설정은 [SEO.md](SEO.md)에 있습니다.
> 하나 끝내면 `[ ]`를 `[x]`로 바꾸세요. 새로 생기면 AI도 여기에 추가합니다(아래 "이 문서 쓰는 법").

범례: 🔴 이게 있어야 다음 작업이 진행됨 · 🟡 결정이 필요함 · 🟢 직접 실행/확인하면 됨

---

## 0. 12/05 화면 이식(디자이너 퍼블리싱 → MAC-Studio)에서 생긴 일

> 브랜치 `design/frontend-takeover`(main·라이브 미반영). 화면은 디자이너 원본(mac-web)과 마크업·픽셀까지 같게 옮겼고(9개 페이지 × 밝은·어두운 × 1440·768·390px),
> 로그인·저장은 팀 기능(`lib/auth*`, `lib/saved*`, `lib/email-verification`, `lib/social-auth`)을 그대로 씁니다. 연결부는 `lib/session.ts` 한 곳.
> 전체 내용·테스트 결과·리뷰 항목은 [FRONTEND_HANDOFF.md](FRONTEND_HANDOFF.md).

- [x] **회원가입 인증코드 단계 추가**(12/05 결정). 서버 규칙(이메일 인증 후 가입)대로 원본 회원가입 뒤에 '이메일 인증' 단계를 원본 부품으로 붙였어요.
- [x] **마이페이지 예시 데이터 삭제**(12/05 결정). 실제로 저장한 것만 보여요(팀 원칙 '화면에 거짓 없애기').
- [x] **팀 화면을 DS 부품으로 다시 입힘**(12/05 결정): `/reset-password`, `/withdraw`, 소셜 팝업 `/auth/*`, 404, 확인 창. 로직은 그대로, 문구는 MAC 말투로 맞춤(HANDOFF 3-3).
- [x] **DS에 없던 공통 부품**(12/05 결정): 알림 `components/ui/Toast.tsx`, 불러오는 중 `components/ui/Spinner.tsx`, 위험 버튼 `Button variant="danger"`. 모두 토큰만 써요.
- [ ] 🟡 **라이브러리 추가 리뷰: `motion` 12.43.0(MIT)** — 홈 스크롤 연출 4곳. 대체가 어려운 이유는 HANDOFF 6-1.
- [ ] 🟡 **실제 서버 연결 후 확인**(HANDOFF 5절): 가입 메일·로그인 유지·소셜 3종·재설정·탈퇴·저장 서버 반영(`figure.editor` 필드 보존)·다른 기기 목록·삭제 API.
- [x] **위험 버튼 색 대비**(12/05): 새 토큰 `--color-bg-danger`(red-700 `#d22030`)로 5.26:1. 마이페이지 삭제 확인 버튼도 같은 토큰 → 디자이너 원본(mac-web)에도 반영 필요.
- [ ] 🟡 **예전에 저장한 차트 호환성**(HANDOFF 6-7): 옛 편집 화면의 모양(색 hex·글꼴·여백 등)은 새 편집 화면에 칸이 없어 기본값으로 열리고, 다시 저장하면 덮여요. 받아들일지·변환할지, 서버의 옛 `figure` 처리 결정.
- [ ] 🟢 **경고 목록**(HANDOFF 6-4): `motion` 경고 없음, 팀 소셜 팝업 페이지 즉시 이동 경고 2개, MyPage lint 경고 1개.
- [ ] 🟡 **lib 메시지 띄어쓰기**: 화면은 '인증코드', `lib/auth-api` 등은 '인증 코드'. 한쪽으로 맞출지 결정(팀 코드라 손대지 않음).
- [ ] 🟡 **원본 화면 파일의 주석은 한국어 그대로** 뒀어요(원본과 줄 단위로 비교하려고). 영어로 바꿀지 정해 주세요.
- [ ] 🟡 **확인 창이 두 개**: 마이페이지(원본 부품)와 탈퇴(`components/confirm-dialog.tsx`)에 따로 있어요. 합칠지 결정.
- [ ] 🟢 **쓰지 않게 된 옛 화면 코드 정리**(팀 리뷰 후): `components/charts/*`, `components/home/*`, `site-header.tsx`, `site-footer.tsx`, `theme-toggle.tsx`, `app-toaster.tsx`,
  옛 라우트(`app/guide/page.tsx`, `app/studio/editor/*`, `app/studio/loading/*`, `app/mypage/layout.tsx`). 지금은 지우지 않고 남겨 뒀어요.
- [ ] 🟢 **개발 모드 경고(팀 기존 코드)**: `/auth/callback/[provider]`, `/auth/mock/[provider]`의 `page.tsx`가 `<Suspense>` 밖에서 `await params`를 읽어요.
  동작·빌드는 문제없어요. 고치려면 본문을 `<Suspense>`로 감싸거나 `export const instant = false`(HANDOFF 6-4).

## 1. 지금 바로 (🔴 코드 정리)

- [ ] 🔴 **커밋되지 않은 작업이 있어요(약 25개 파일).** 현재 `develop` 브랜치에서 바로 작업한 상태입니다(`git status`로 확인).
  `develop`에서 새 브랜치(예: `feat/261124`)를 따서 옮기고, 묶음별로 커밋한 뒤 `develop`으로 PR하세요.
  - 묶음 제안: ① SEO(`lib/seo.ts`, 사이트맵·robots·공유 이미지·구조화 데이터·404·`seo:check`) ② Next.js 보안 업데이트(`package.json`, `package-lock.json`) ③ 문서(CLAUDE.md, README, docs/TODO·SEO·EH_TODO, `.env.example`)
  - 커밋 접두사: `feat:` `fix:` `refactor:` `style:` `docs:` (CLAUDE.md "Git 규칙")
- [ ] 🟢 **Next.js 업데이트 결과 확인.** `next`를 16.4.2 → **16.4.6**으로 올렸어요(`eslint-config-next`도 같은 버전).
  Next.js 보안 경고 8건이 사라졌고, `lint`·`build`·`seo:check`·스튜디오 핵심 흐름(업로드 → 차트 선택 → 편집)은 확인했습니다.
  PR에 `package.json`과 `package-lock.json` 변경이 들어가니 리뷰 때 같이 봐 주세요.
- [ ] 🟡 **남은 보안 경고 7건(개발 도구)**: `typescript-eslint`, `minimatch`가 원인이고 린트 도구라서 사용자에게 가는 코드에는 영향이 없어요.
  `npm audit fix`로 올릴지, 그대로 둘지 정해 주세요(AI에게 시키면 따로 확인하며 진행해요).
- [ ] 🟢 **로컬에서 눈으로 확인**: `npm run dev` → 홈(스크롤 효과·차트 목록·호버 미리보기), `/studio`(차트 선택 패널), 편집 화면, 마이페이지, 모바일 폭(≡ 메뉴)

---

## 2. 결정이 필요해요 (🟡 입력 필요)

> 2026-12-03에 팀장이 답한 내용을 반영했어요. 디자인은 나중에 한꺼번에 바꾸므로 그때 다시 묻는 항목은 열어 두었어요.

### 2-1. 제품 정책
- [x] **데이터셋 수정 시 저장 정책**: **① 모든 차트에 반영**(백엔드 정책을 따름). MAC-BE는 `PATCH /datasets/{id}`로 데이터셋 하나를 그대로 고치고, 그 데이터셋의 모든 차트 썸네일만 지워요(차트는 남아요). 분리 저장(`datasetMode`) 같은 기능은 BE에 없고, 회원 안에서 같은 이름의 데이터셋은 만들 수 없어요(409). 지금 FE 동작과 같아서 코드 변경은 없어요. ([TODO 4-2](TODO.md))
- [x] **마이페이지 "새 차트 만들기" 흐름**: 차트 유형만 고르는 모달 → 바로 로딩 → 편집으로 바꿨어요. ([TODO 4-1](TODO.md))
- [x] **같은 항목 묶기(집계) 기능**: 추천안대로 차트 옵션 "같은 항목 묶기"(묶지 않음 / 합계 / 평균 / 개수)로 넣었어요. 막대·그룹 막대·누적·100% 누적·원형·도넛·파레토에서 써요. ([TODO 4-3](TODO.md))
- [x] **막대 차트의 항목별 색 지정**: 넣었어요. 기본은 한 색이고, 항목별로 따로 고르면 그 항목만 바뀌어요(항목 10개까지).
- [x] **회원 용량 수치**: 백엔드 값과 같아서 확정(업로드 5MB 비회원 / 10MB 회원, 저장 30MB). ([TODO 4-6](TODO.md))
- [x] **브라우저 저장소 보관 기간**: 백엔드 정책을 따라요(저장 데이터 90일 = BE의 90일 정리, 로그인 30일 = BE refresh 묶음 30일). 서버 저장으로 완전히 바뀌면 로컬 정리는 필요 없어져요. ([TODO 4-7](TODO.md))
- [x] **로그인·회원가입 옆 광고 자리**: 그대로 둬요.

### 2-2. 디자인·문구
> 디자인은 나중에 한꺼번에 바꿀 예정이라 지금 답할 수 있는 것만 정했어요.
- [x] **차트 글꼴**: 지금 목록을 그대로 써요. ([TODO 4-5](TODO.md))
- [x] **`/studio` 화면의 큰 제목(H1)**: 지금 "스튜디오"를 유지하고, **디자인을 바꿀 때 같이 정해요**(2026-12-03 결정). 후보는 "무료 차트 만들기".
- [x] **도넛 차트 샘플 데이터**: 지금 그대로. ([TODO 4-8](TODO.md))
- [x] **Expert(유료) 브랜딩과 내용**: 홈의 Expert 섹션과 "Expert에서는…" 안내 문구를 모두 지웠어요(README도 정리).
- [x] **베타 출시 일정**: 베타 없이 바로 정식 출시해요. 출시 날짜가 정해지면 README에 적어요.
- [x] **세계 지도의 경계 표시 · 작은 나라**: 기본값(`world-atlas` 110m, 데이터 그대로)으로 가요. 분쟁 지역 표기와 아주 작은 나라(싱가포르·모나코 등이 안 보임)는 바꾸지 않았어요. 나중에 바꾸려면 `components/charts/map-chart.tsx`.
- [x] **디자인 전면 개편(2026-12-04)**: 인계 폴더(mac-web-handoff-20261203) 기준으로 공통 스타일·홈·하위 페이지·스튜디오 흐름·편집기(3단)·마이페이지를 바꿨어요. 로직은 그대로예요.
  - [ ] 🟡 **인계와 다르게 둔 것 확인**: 홈의 막대→선 변환·3D 장면·헤더 색 전환은 넣지 않았어요(스크롤 효과는 자체 구현). 편집기 차트 유형 아이콘은 분류별 하나씩이에요. 데이터에 안 맞는 차트 유형은 막지 않아요.
  - [x] **`/usage`의 "바로 시작하기"**: 인계의 `/start`가 없어서 `/studio`로 연결해요(2026-12-04 결정).
  - [x] **이용약관·개인정보처리방침 본문**: 인계 본문은 "준비 중" 임시 안내라서, 지금 저장소의 본문을 유지해요(화면 모양만 새 디자인). 정식 문구 확정은 출시 전에 따로 해요(2026-12-04 결정).
  - [x] **공유 이미지(OG) 글꼴**: Pretendard(npm 패키지 otf)로 바꾸고 `app/fonts`의 에스코어 드림 파일은 지웠어요(2026-12-04).

---

## 3. 자료를 구해야 해요 (🔴 받아야 진행됨)

- [x] **서비스 도메인**: `www.studiomac.co.kr`로 정해졌어요. 지금은 Vercel에 배포하고 나중에 AWS로 옮길 예정이에요. 남은 일: 호스팅(Vercel, 나중에 AWS) 환경변수에 `NEXT_PUBLIC_SITE_URL=https://www.studiomac.co.kr` 설정, 도메인 연결, 이전할 때도 같은 값 유지. (SEO.md 5번 A)
- [ ] 🟢 **사업자 정보** (나중에 입력): 상호, 대표자, 사업자등록번호, 통신판매업 신고번호, 주소, 이메일, 전화번호 → `lib/company.ts` (푸터에 자동 표시). 상호·주소·전화번호는 다른 채널(네이버·SNS 등)과 **똑같이** 쓰세요. ([TODO 8-4](TODO.md))
- [ ] 🟡 **이용약관·개인정보처리방침 본문**: 이용약관은 AI가 쓴 **임시본**을 올렸어요(`app/terms/page.tsx`, 버전 v1). 정식 출시 전에 법무 검토가 필요해요. 개인정보처리방침은 아직 안내 문구뿐이에요(`app/privacy/page.tsx`). 본문을 고치면 `lib/seo.ts`의 `lastModified`도 그날로. ([TODO 8-5](TODO.md))
- [x] **공식 SNS·채널 주소**: 인스타그램 `@make_a_chart_studio`를 Organization `sameAs`에 넣었어요(`lib/seo.ts`의 `INSTAGRAM_URL`). 다른 채널이 생기면 같은 곳에 추가.
- [ ] 🟢 **디자인 팀에서 받을 것**(나중에 한꺼번에): 192×192·512×512 아이콘, 공유 이미지(OG) 1200×630, 정사각형 로고.
- [ ] 🟢 **카카오·구글·네이버 개발자 콘솔 키** (나중에): 앱을 만들고 클라이언트 ID를 `NEXT_PUBLIC_*_CLIENT_ID`에, 콜백 주소 `https://www.studiomac.co.kr/auth/callback/{google|kakao|naver}`를 콘솔과 BE의 `*_OAUTH_REDIRECT_URIS`에 등록해요. 카카오는 이메일 동의항목에 비즈앱 전환이 필요할 수 있어요.
  - **카카오 콘솔 체크리스트**(코드는 준비됨, 콘솔 작업만 남음): ① 앱 만들기 → 앱 키의 **REST API 키**를 `NEXT_PUBLIC_KAKAO_CLIENT_ID`에 ② 카카오 로그인 **활성화** ③ **Redirect URI**에 `http://localhost:3000/auth/callback/kakao`와 `https://www.studiomac.co.kr/auth/callback/kakao` 등록(글자 하나라도 다르면 KOE006) ④ 동의항목: 닉네임, 이메일(이메일은 비즈앱 전환 필요. 코드가 `scope`를 보내지 않으니 콘솔에서 켠 항목만 동의 화면에 떠요) ⑤ **Client Secret**은 BE 설정에만(프론트에 두지 않아요) ⑥ PKCE는 FE가 보내고(`code_challenge`), BE가 토큰 교환 때 `code_verifier`를 써요. BE에 확인 요청.
- [ ] 🟡 **이메일 발송(SMTP)**: BE 문서를 보면 발송은 BE 설정(`MAIL_HOST`·`MAIL_PORT`·`MAIL_USERNAME`·`MAIL_PASSWORD`·`MAIL_FROM`)이라 FE는 할 일이 없어요. 어떤 발송 서비스(Gmail·Brevo·네이버 등)를 쓸지, `MAIL_FROM` 주소(예: `@studiomac.co.kr`)는 BE 담당과 정하세요. 가입 인증코드는 6자리·5분 유효·재전송 60초 뒤·시간당 5회가 BE 기본값이에요.

---

## 4. 계정이 있어야 하는 직접 작업 (🟢)

> 2026-12-03: 출시 직전에 한꺼번에 할게요.

순서와 방법은 [SEO.md 5번](SEO.md)에 있어요.

- [ ] 🟢 **AWS(EC2) 배포 준비** ([DEPLOY_AWS.md](DEPLOY_AWS.md) 1~5번): EC2(Ubuntu 24.04, x86) 만들기 + 탄력적 IP, DNS A 레코드(`www`와 루트 도메인), 서버 처음 설정(Node 22·nginx·certbot·`deploy` 계정), 배포용 SSH 키, GitHub `production` 환경의 Secrets·Variables 입력, 첫 배포 실행
- [ ] 🟢 **Vercel**: 도메인 연결, www/non-www 중 하나로 Redirect, 환경변수 입력(`NEXT_PUBLIC_*`), `develop` → `main` PR 병합 후 새 배포가 뜨는지 확인
- [ ] 🟢 **Google Search Console**: 소유 확인(`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`), `sitemap.xml` 제출, 홈·`/studio` 색인 요청
- [ ] 🟢 **네이버 서치어드바이저**: 소유 확인(`NEXT_PUBLIC_NAVER_SITE_VERIFICATION`), 사이트맵 제출, 수집 요청
- [ ] 🟢 **GA4(선택)**: 측정 ID를 `NEXT_PUBLIC_GA_ID`에 넣기. **먼저 개인정보처리방침에 Google Analytics 사용을 적어야 해요.**
- [ ] 🟢 **운영 사이트 점검**: `npm run seo:check -- https://실제주소`, Rich Results Test, PageSpeed Insights(모바일) 측정
- [ ] 🟢 **매주 Search Console 확인**: 색인 범위, 성능, Core Web Vitals, 오류

---

## 5. AI가 직접 확인하지 못한 것 (🟢 실제 기기·환경에서 확인)

> 2026-12-03: 출시 직전에 한꺼번에 할게요.

- [ ] 🟢 **갤럭시에서 파일 업로드**: 파일 선택 창이 카메라·사진이 아니라 파일 목록으로 열리는지(`accept`에 문서 형식을 추가한 변경)
- [ ] 🟢 **소셜 로그인 팝업**: 실제 브라우저에서 팝업이 열리고 닫힌 뒤 로그인 상태가 되는지. 개발 환경에서는 팝업이 막혀 **팝업이 막혔을 때의 전체 페이지 이동 방식만** 확인했어요. 실제 카카오·구글·네이버 로그인은 키와 백엔드가 있어야 해서 아직 못 해봤어요.
- [ ] 🟢 **모바일 실기기**: ≡ 메뉴, 편집 화면, 마이페이지, 차트 카드를 탭했을 때 미리보기, 화면 가장자리에서 팝업 위치
- [ ] 🟢 **링크 공유 미리보기**: 카카오톡·Slack·Pumble에 주소를 올려 제목·설명·이미지가 제대로 나오는지(도메인 확정 후)
- [ ] 🟢 **속도 측정**: LCP·INP·CLS(PageSpeed Insights). 측정하지 않았어요.
- [ ] 🟢 **터치 요소 크기·색 대비**: 11~12px 글자의 작은 버튼, 흐린 보조 글자 ([TODO 7-9](TODO.md))
- [ ] 🟢 **다크 모드**: 마이페이지 로그인 후 화면은 라이트에서만 확인했어요. 다크에서 한 번 훑어보기(그 밖의 새 화면은 확인했어요)
- [ ] 🟢 **데이터셋 표(DataGrid) 큰 파일**: 3,000행 이상에서 데이터셋 탭이 느린지([TODO 4-4](TODO.md))

---

## 6. 팀·커뮤니케이션 (🟢)

- [ ] 🟢 **팀원에게 공유**: `CLAUDE.md`, `docs/TODO.md`, `docs/SEO.md`를 읽게 하고, AI 작업 순서(계획 먼저 → 한 번에 하나)를 안내
- [ ] 🟡 **백엔드 연동 결정** (자세한 내용은 `docs/BE_INTEGRATION.md`): **BE 기준으로 FE를 맞추기로** 했어요. 2026-12-03에 BE 저장소(MAC-BE)를 읽고 정리한 것:
  - [x] `chartType`: BE는 `chart_type VARCHAR(30)`에 "프론트 구현을 따르는 문자열"로 저장해요 → **한글 이름 그대로** 보내요(가장 긴 이름도 30자 안).
  - [x] 탈퇴: BE는 탈퇴 즉시 `WITHDRAWN`, **3개월 뒤 삭제**, 탈퇴한 이메일은 재가입 불가(탈퇴 화면에서 안내). 약관 문구에 반영했어요.
  - [x] 약관·개인정보 버전: BE 기본값 `v1` = FE `NEXT_PUBLIC_TERMS_VERSION=v1`로 일치. 약관을 고치면 두 곳의 버전을 같이 올려요.
  - [x] 토큰·비밀번호: BE 기본값을 따라요(Access 10분, Refresh 7일, 묶음 30일, 비밀번호 8자 이상 = FE 검증과 같음). BE 문서가 "운영 확정 전"이라고 적어 둔 값이라, BE가 바꾸면 같이 따라가요.
  - [x] **쿠키·도메인(2026-12-05 변경)**: 브라우저는 BE를 직접 부르지 않고 **FE 서버(Next.js `rewrites`)를 거쳐요**. `BE_ORIGIN`에 BE 주소를 넣으면 돼서, 아래 12-03 결정의 쿠키 때문에 `api.` 도메인을 맞출 필요는 없어졌어요(남은 BE 설정은 그대로). 12-03 결정 기록: **API를 같은 상위 도메인(`api.studiomac.co.kr`)에 둬요**(2026-12-03 결정). `SameSite=Lax` 쿠키가 FE 코드 변경 없이 동작해요. 남은 일(BE 담당과, 배포 전 필수): `CORS_ALLOWED_ORIGINS=https://www.studiomac.co.kr`, `AUTH_SECURE_COOKIE=true`, 소셜 콜백 허용 목록(`*_OAUTH_REDIRECT_URIS`)에 `https://www.studiomac.co.kr/auth/callback/{google|kakao|naver}` 등록, FE `NEXT_PUBLIC_API_BASE=https://api.studiomac.co.kr`.
  - [x] 기존 브라우저 저장 데이터(`saved:v3`): **서버로 옮기지 않고 버려요**(2026-12-03 결정). 데모 데이터라 옮길 가치가 없고 90일이 지나면 자동으로 정리돼요. 출시 후 실제 사용자 데이터가 생기면 이관을 다시 검토해요.
- [ ] 🟢 **BE 팀에 질문 전달**: `docs/BE_INTEGRATION.md` §8의 질문 10개와 §7-5(목록·상세·삭제·차트 추가·한도 조회 API 일정)
- [ ] 🟢 **BE 팀에 API 요청 (2026-12-03 비교 결과)**: 데이터셋·차트 **삭제**, 데이터셋 **표 데이터 조회**, 차트 **figure 조회** API가 BE에 없어요. 이게 있어야 마이페이지 열기·삭제·새로고침 복원을 서버로 옮길 수 있어요. 질문은 BE_INTEGRATION §8의 11·12번. FE 할 일은 TODO 6-9.
- [ ] 🟢 **백엔드와 정할 것**: 카카오에서 이메일을 못 받는 계정 처리, 탈퇴 시 즉시 삭제 vs 보관 기간, 데이터셋 저장 위치(DB vs 오브젝트 스토리지), 같은 이메일의 소셜·이메일 계정 연결 정책(`EMAIL_CONFLICT`), 쿠키 도메인(`app.` / `api.`)
- [ ] 🟢 **디자인 전달 문서 반응 확인**: `docs/design-handoff/design-handoff.html`과 zip을 보냈어요.

---

## 이 문서 쓰는 법

- 사람이 정해야 하는 것이 생기면(수치, 정책, 문구, 도메인, 키, 계정) AI는 **임의로 정하지 말고 여기에 한 줄 추가**하고 물어봅니다(CLAUDE.md "하지 말 것").
- 결정이 나면 `[x]`로 바꾸고 결과를 한 줄 적은 뒤, 코드에 반영할 일은 [TODO.md](TODO.md)로 옮기거나 AI에게 시키세요.
- 오래된 항목은 지우지 말고 `[x]`로 남겨 두면 나중에 이유를 찾기 쉬워요.
