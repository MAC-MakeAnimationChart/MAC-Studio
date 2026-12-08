@AGENTS.md

# MAC Studio — AI 작업 가이드

MAC(Make A Chart)의 무료 버전 **Studio**. CSV·XLSX를 올리면 차트를 만들고 다듬어서 이미지로 내려받는
비개발자용 노코드 도구입니다. 유료 버전 Expert는 이 저장소의 범위가 아닙니다.
작업 목록은 [docs/TODO.md](docs/TODO.md), 검색엔진 최적화는 [docs/SEO.md](docs/SEO.md)에 있고, 프로젝트 소개는 [README.md](README.md)에 있습니다.

## 먼저 알아둘 것

- **모든 처리는 브라우저에서 합니다.** 파일 읽기, 차트 그리기, 이미지 내보내기에 서버가 없습니다.
- **백엔드는 아직 없습니다.** 로그인·저장·이메일 인증은 브라우저 저장소를 쓰는 **데모 구현**입니다
  (`lib/auth.ts`, `lib/saved.ts`, `lib/email-verification.ts`, `lib/auth-api.ts`의 mock).
  이 데모 코드의 보안 수준을 높이려고 하지 마세요. 서버가 생기면 통째로 바뀝니다.
- **FE 서버 경유 원칙**: 파일 읽기·차트 그리기·내보내기는 브라우저 안에서만 합니다. 로그인·저장처럼 BE가 필요한 호출만 브라우저 → 이 사이트의 `/api/v1/*` → Next.js `rewrites`(`BE_ORIGIN`) → BE 순서로 갑니다. 브라우저에서 BE 주소로 직접 `fetch`하지 말고 `lib/api-client.ts`의 `api()`만 쓰세요.
- **사용 데이터(이벤트)는 `lib/track.ts`의 `track()`으로만** 보냅니다. 파일 이름·열 이름·셀 값·차트 제목은 절대 넣지 않고, 사용자 데이터를 보여 주는 화면에는 `data-clarity-mask="True"`를 붙입니다. 목록과 규칙은 [docs/ANALYTICS.md](docs/ANALYTICS.md).
- 사용자에게 보이는 글은 **한국어 해요체**("저장했어요", "다시 시도해 주세요")입니다. 코드 주석과
  변수명은 영어입니다.
- 이 프로젝트의 Next.js는 학습 데이터와 다른 버전(16)입니다. Next 관련 코드를 쓰기 전에
  `node_modules/next/dist/docs/`의 해당 문서를 읽으세요.

## 명령어

```bash
npm install        # 처음 한 번
npm run dev        # 개발 서버 http://localhost:3000
npm run lint       # 코드 검사 (에러 0개여야 함)
npm run build      # 프로덕션 빌드 (타입 검사 포함, 반드시 통과해야 함)
npm run seo:check  # npm start로 띄운 사이트의 검색엔진 설정 점검 (페이지·메타데이터를 건드렸을 때)
```

작업을 끝내기 전에 **`npm run lint`와 `npm run build`를 둘 다 실행**하고, 화면이 바뀌는 작업이면
`npm run dev`로 직접 열어서 확인하세요. 테스트 코드는 없습니다.

## 폴더 구조

**12/05부터 화면은 디자이너의 퍼블리싱 원본(mac-web)을 그대로 옮긴 것입니다.** 디자인 규칙은
[docs/design-system/DESIGN.md](docs/design-system/DESIGN.md)에 있습니다. 화면 모양·간격·색·움직임을 바꾸는 변경은
디자이너 확인 없이 합치지 않습니다(전 페이지가 원본과 마크업·픽셀까지 같은 상태로 옮겨졌습니다).

```
app/                페이지: / (홈), /studio (서비스 소개), /charts, /guide/data, /usage, /start (올리기→확인→선택→편집),
                    /mypage, /login, /signup, /reset-password, /withdraw, /terms, /privacy, /auth/* (소셜 로그인 팝업)
                    옛 주소(/guide, /pricing, /studio/editor, /studio/loading)는 next.config.ts에서 새 주소로 넘깁니다.
components/ui/      기본 부품(Button(위험 버튼 variant="danger" 포함), Field, Dropdown, Accordion, Icon, ChartGlyph, Reveal,
                    ThemeToggle, Toast(알림, sonner를 토큰으로 감쌈), Spinner(불러오는 중) …)
components/page/    페이지 부품: StartFlow(시작하기), EditorTool(편집 툴), MyPage, AuthForm, AuthLayout, PageParts,
                    차트 그리기 DataChart(기존 12종) · DataChartPlus(새 16종) · chartKit(공통)
components/sections/ 홈 구간과 SiteHeader / SiteFooter
components/mock/    홈·소개 페이지의 앱 화면 그림(예시 데이터로 그린 일러스트)
components/fx/      배경 효과
content/            화면에 보이는 모든 글(common.ts, home.ts, pages.ts). 문구는 여기서만 고칩니다.
lib/session.ts      화면이 로그인·저장을 부르는 단 하나의 입구 → 아래 팀 기능으로 연결
lib/ (팀 기능)      auth.ts · auth-api.ts · api-client.ts · social-auth.ts · email-verification.ts (로그인),
                    saved.ts · saved-sync.ts (저장, BE 미러), storage-*.ts, seo.ts, limits.ts, company.ts
lib/ (화면 계산)     chartCatalog.ts(28종 목록), chartColumns.ts(새 16종 열 고르기), dataCheck.ts(데이터 점검),
                    readTable.ts(CSV·XLSX 읽기), exportChart.ts(JPG·PNG·TIFF·CSV), table-dates.ts,
                    motion.ts(스크롤 연출, 라이브러리 motion), reduced-motion.ts(움직임 줄이기 설정 읽기)
docs/               TODO · SEO · EH_TODO · DEPLOY_AWS · BE_INTEGRATION · FRONTEND_HANDOFF(12/05 이식 인수인계) · design-system/DESIGN.md
```

사용자 흐름: `/start` 한 페이지에서 파일 올리기 → 데이터 확인 → 차트 선택 → 편집 및 다운로드.
저장하면 데이터셋 폴더 아래에 쌓입니다(마이페이지). 비회원이 저장을 누르면 만들던 차트를 잠깐 맡겨 두었다가 로그인·가입하는 순간 저장합니다.

**쓰지 않는 옛 화면 코드:** `components/charts/*`, `components/*.tsx`(소문자 파일 중 analytics · analytics-client · json-ld · session-restore ·
storage-cleanup · social-callback · mock-provider · reset-password-form · withdraw-form · confirm-dialog 를 뺀 나머지),
`lib/chart-spec.ts` 외 차트 계산 파일 일부는 리디자인 전 화면이 쓰던 것입니다. 새 화면은 이 파일들을 import하지 않습니다
옛 홈(`components/home/*`), 옛 머리·꼬리(`site-header.tsx`, `site-footer.tsx`), 옛 라우트(`app/guide/page.tsx`, `app/studio/editor/*`,
`app/studio/loading/*`, `app/mypage/layout.tsx`)도 팀 리뷰 전까지 남겨 둡니다(옛 라우트는 next.config.ts 이동 규칙 때문에 열리지 않아요).
(삭제 여부는 docs/EH_TODO.md). 새 작업에 쓰지 마세요. 로고는 팀 파일 이름 `components/brand/logo.tsx`를 씁니다(대소문자만 다른 이름 바꾸기 금지).

## 화면에서 로그인·저장이 연결되는 방식

- 화면은 `lib/session.ts`의 `useSession` · `signIn` · `signOut` · `useSavedSets` · `saveChart` · `holdPending`만 부릅니다.
  안쪽은 팀 기능 그대로입니다: 로그인 표시 `lib/auth.ts`, 서버 호출 `lib/auth-api.ts`(mock 스위치 `NEXT_PUBLIC_IS_MOCK`),
  저장 `lib/saved.ts`(`mac-studio:saved:v3:*`) + mock이 아니면 `mirrorToServer`(`lib/saved-sync.ts`).
- 저장하는 차트는 그대로 `ChartSpec`(BE의 `figure`)입니다. 차트 유형은 `lib/chartCatalog.ts`의 한글 이름(팀 카탈로그와 같은 글자),
  고른 열은 `labelCol` · `valueCol` · `extraCols` · `xCol` 등에 들어갑니다. 화면 쪽 모양(`MyChart`)과의 변환은 `lib/session.ts` 한 곳.
- 편집 화면의 상태(옵션 · 배경 · 행 범위 · 정렬 · 개수, `SavedEditorState` in `components/page/EditorTool.tsx`)는 `figure.editor`에 함께 저장되고,
  ChartSpec에 같은 뜻의 칸(subtitle · footer · legend · rowMode · sort · topN · errorCol …)도 채웁니다. 다시 열면 `initialState`로 복원됩니다.
- 회원가입은 팀 서버 규칙대로 두 단계(정보 입력 → 이메일 인증코드)입니다. 소셜 로그인은 `lib/social-auth.ts` 팝업, 비밀번호 찾기는 `/reset-password`.

## 차트 (28종)

- 목록·분류·이름: `lib/chartCatalog.ts` (`CATALOG`, 이름은 팀 `lib/chart-catalog.ts`와 글자 하나까지 같습니다).
- 그리기: 기존 12종은 `components/page/DataChart.tsx`, 새 16종은 `components/page/DataChartPlus.tsx`(지도 모양만 `WorldShapes.tsx`, "use client").
  둘 다 960×600 판 위에 같은 문법(제목·범례 알약·그라데이션)으로 그립니다. 색은 `--color-chart-1..8` 토큰.
- 새 16종이 쓰는 열(날짜·출발/도착·숫자 열 여러 개)은 `lib/chartColumns.ts`, 차트별 안내 문구는 `content/pages.ts`.
- `DataChart`는 서버 컴포넌트(소개 페이지의 앱 그림)에서도 쓰입니다. 훅이 필요한 조각은 별도 "use client" 파일로 뺍니다.


## 검색엔진 최적화(SEO) 규칙

전체 설명·체크리스트 현황·배포 후 할 일은 **[docs/SEO.md](docs/SEO.md)** 에 있습니다. 코드를 고칠 때 지킬 규칙만 적습니다.

- **모든 페이지의 제목·설명·색인 여부는 `lib/seo.ts`의 `SITE_PAGES` 한 곳**에 적습니다. 사이트맵(`app/sitemap.ts`)과 robots(`app/robots.ts`)는
  여기서 자동으로 만들어지니 직접 고치지 않습니다.
- **새 페이지를 만들면** `SITE_PAGES`에 먼저 추가하고, 페이지에서 `export const metadata = pageMetadata("/경로")`를 씁니다.
  `"use client"` 페이지는 `metadata`를 내보낼 수 없으니 같은 폴더의 `layout.tsx`가 대신 내보냅니다(`app/mypage/layout.tsx` 참고).
- 페이지에서 `<title>`, `<meta>`, `openGraph`를 **직접 쓰지 마세요**(공유 이미지·언어가 사라집니다). 사이트 주소는 `https://…`를 직접 쓰지 말고 `SITE_URL`(`lib/seo.ts`)을 씁니다.
- 색인하는 페이지: `<h1>` **하나만**, 설명 120~155자, 제목은 짧게(한글 30자 안팎). 로그인 후 화면은 `index: false`.
- `robots`로 막은 페이지에 `noindex`만 기대하지 마세요(막으면 크롤러가 읽지 못합니다). 이유와 규칙은 docs/SEO.md 8번.
- 페이지 **내용**을 바꾸면 그 페이지의 `lastModified`를 바꾼 날짜로 고칩니다(배포 날짜가 아닙니다).
- `app/opengraph-image.tsx`에서 파일 읽기는 **모듈 맨 위**에서 합니다. 함수 안에서 읽으면 요청마다 서버가 그림을 만들어 비용이 생깁니다.
- 이미지는 `next/image`를 쓰고 `alt`를 씁니다(장식이면 `alt=""`). 서드파티 스크립트는 `next/script`로만, 그리고 `components/analytics.tsx`처럼 환경변수로 켜고 끌 수 있게 합니다.
- 끝낸 뒤 `npm run build` → `npm start` → `npm run seo:check`가 모두 통과해야 합니다.

## 브라우저 저장소 (오래 남기지 않습니다)

`localStorage`는 읽고 쓰는 것이 동기라서, 안 쓰는 데이터가 쌓이면 모든 페이지가 느려집니다. 그래서 **저장하는 모든 것에
보관 기간이 있고**, `lib/storage-cleanup.ts`가 페이지를 열 때마다(브라우저가 한가할 때) 기간이 지난 것을 지웁니다.

| 데이터 | 위치 | 보관 |
| --- | --- | --- |
| 작업 중인 차트(새로고침 대비), 이메일 인증 정보 | sessionStorage | 탭을 닫으면 사라짐 |
| 소셜 로그인 진행 중 정보(`mac-studio:social:*`) | localStorage | 10분 |
| 로그인 표시(`mac-studio:user`) | localStorage | 마지막 사용 후 30일 |
| 계정별 저장 데이터(`mac-studio:saved:v3:*`) | localStorage | 그 계정을 마지막으로 쓴 뒤 90일 |
| 옛 형식 저장 데이터(`saved:v1`, `v2`) | localStorage | 바로 삭제 |
| 비회원이 저장하려던 차트(`mac-studio:pending-save`) | sessionStorage | 탭을 닫으면 사라짐 |
| 밝은·어두운 모드 선택(`mac-theme`) | localStorage | 계속(값 하나) |

- **새 키를 만들면** `lib/storage-keys.ts`에 등록하고, 보관 기간을 정해 `sweepStorage()`에 정리 규칙을 추가하세요.
  기간 없이 계속 쌓이는 키는 만들지 않습니다. 가능하면 `sessionStorage`를 먼저 고려하세요.
- 저장된 데이터는 마이페이지에 "90일이 지나면 정리돼요"로 안내합니다(`RETENTION`). 기간을 바꾸면 안내 문구도 같이 바뀝니다.
- 백엔드로 저장이 옮겨가면 계정별 저장 데이터 정리(4번 단계)는 필요 없으니 그때 제거하세요.
- `useStoredString`(`lib/external-store.ts`)은 렌더마다 `localStorage`를 읽습니다. 큰 값을 여러 곳에서 읽지 마세요.

## 코드 스타일 (중요: 파일마다 다릅니다)

프로젝트에 Prettier 설정 파일이 없고, 폴더마다 스타일이 다릅니다.

| 위치 | 스타일 |
| --- | --- |
| `components/charts/*`, `lib/chart-*.ts`, `lib/export.ts`, `lib/saved.ts`, `lib/auth.ts` 등 | 세미콜론 없음, 작은따옴표, 한 줄 최대 약 210자 |
| `app/*`, `components/*`(charts 제외), `lib/csv.ts`, `lib/workspace.ts`, `lib/auth-api.ts`, `lib/social-auth.ts` 등 | Prettier 기본값 (세미콜론, 큰따옴표) |
| 디자이너 원본에서 온 화면 파일(`components/{ui,page,sections,mock,fx,brand}`, `content/*`, `lib/chartCatalog.ts` 등) | 세미콜론·큰따옴표, 한 줄이 길 수 있음. **주석은 원본 그대로 한국어**(원본과 줄 단위로 비교·동기화하려고 그대로 둡니다). 포맷터를 돌리지 마세요. |

**애매하면 수정할 파일을 열어서 확인하세요.** 줄 끝에 `;`가 없으면 위쪽 스타일입니다. 새 파일은 같은 폴더의 이웃 파일을 따라갑니다.

- **`prettier --write`를 폴더 전체(`components`, `lib`, `app`)에 돌리지 마세요.** 파일 수십 개의 모양이 바뀌어
  리뷰가 불가능해집니다. 바꾼 파일에만, 그 파일의 기존 스타일로 맞추세요.
  (차트 쪽: `npx prettier --no-semi --single-quote --print-width 210 --write <파일>`)
- 작업과 상관없는 파일은 건드리지 마세요. 끝낸 뒤 `git diff --stat`으로 바꾼 파일이 의도한 것뿐인지 확인합니다.
- 주석은 "무엇"이 아니라 "왜"를 한두 줄로. 기존 코드의 주석 밀도에 맞추세요.

## 색상과 다크 모드

- 토큰은 `app/globals.css` 한 곳에 있습니다(원시 색 `--color-violet-500` 등 → 역할 토큰 `--color-text-primary`, `--color-bg-primary`,
  `--color-border-default`, `--color-status-error`, `--color-bg-danger` …). 화면에서는 역할 클래스(`text-text-primary`, `bg-bg-primary`)만 씁니다.
  위험 버튼(탈퇴·삭제 확인)은 `bg-bg-danger`(흰 글자 5.26:1), 오류 글자·테두리는 `status-error`입니다.
  글자 크기는 `text-title-lg` · `text-body-md` 같은 글자 스타일, 둥글기는 `rounded-md`(12) 같은 단계만 씁니다. hex·px 값을 직접 쓰지 마세요.
- 다크 모드는 `<html data-theme="dark">`이고 선택은 localStorage `mac-theme`에 남습니다(`components/ui/ThemeToggle.tsx`, 기본은 밝은 모드).
  다크 값은 `globals.css`의 `[data-theme="dark"]` 블록에 역할 토큰별로 있습니다. 새 역할 토큰을 만들면 양쪽에 다 넣습니다.
- 사이트 글꼴은 Pretendard. 자세한 규칙과 이유는 docs/design-system/DESIGN.md.

## Next.js 16에서 이미 겪은 함정

- 컴포넌트가 렌더되는 동안 `new Date()`, `Math.random()`을 쓰면 빌드가 실패합니다(`cacheComponents`).
  이벤트 핸들러나 `useEffect` 안에서만 쓰세요.
- 동적 라우트의 `params`는 Promise입니다(`await params`). 타입은 `PageProps<"/경로/[x]">`.
- `useEffect` 안에서 바로 `setState`를 부르면 린트 에러(`react-hooks/set-state-in-effect`)입니다.
  브라우저 값(주소창, 저장소)은 `useSyncExternalStore`로 읽으세요(`lib/external-store.ts` 참고).
- 서버 컴포넌트에서 훅이 들어 있는 모듈을 import하면 빌드가 실패합니다. 훅이 필요한 파일은 맨 위에 `"use client"`.
- 브라우저 저장소(`localStorage`)는 접근이 막힐 수 있으니 항상 `try/catch`로 감쌉니다.

## 하지 말 것

- 사용자 동의 없이 `git commit`, `git push`, 브랜치 병합을 하지 마세요. 커밋·PR은 사람이 합니다.
- `.env*`에 실제 키를 넣거나 커밋하지 마세요(`.env.example`만 커밋). client secret은 프론트에 두지 않습니다.
- 요청받지 않은 리팩터링, 의존성(라이브러리) 추가, 폴더 구조 변경을 하지 마세요. 새 라이브러리가 필요해 보이면
  먼저 사람에게 물어보세요.
- Expert(유료) 기능을 만들지 마세요.
- **사람이 정해야 하는 것은 임의로 정하지 마세요**(정책, 수치, 문구, 도메인, 키·계정, 법적 내용). `docs/EH_TODO.md`에 한 줄 추가하고 사람에게 물어보세요.
  임시값을 쓰면 코드 주석과 EH_TODO에 "임시"라고 남깁니다.

## Git 규칙

- 브랜치는 `develop`에서 만들고 `develop`으로 PR합니다. `main`은 배포용(Vercel)이라 직접 올리지 않습니다.
- 브랜치 이름 예: `feat/261101`, `fix/261101`. 커밋 메시지 접두사: `feat:` `fix:` `refactor:` `style:` `docs:`.

## AI로 작업하는 순서 (권장)

1. TODO에서 할 일 **하나**만 고릅니다. 한 번에 한 가지씩.
2. AI에게 "먼저 계획만 세워 줘. 어떤 파일을 어떻게 바꿀지 알려줘"라고 시키고, 계획이 TODO의 "건드릴 파일"과 맞는지 봅니다.
3. 구현을 시키고 `npm run lint`, `npm run build`를 돌립니다(둘 다 AI에게 시켜도 됩니다).
4. `npm run dev`로 열어서 직접 눌러 봅니다. 라이트/다크 모드, 모바일 폭(브라우저 개발자도구)까지 확인합니다.
5. `git diff --stat`으로 의도한 파일만 바뀌었는지 확인한 뒤 커밋·PR.
6. 막히면 같은 질문을 반복하지 말고 에러 메시지 전체를 AI에게 붙여 주고, 그래도 안 되면 팀장에게 물어보세요.
