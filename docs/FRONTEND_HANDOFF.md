# 프론트 인수인계 — 디자인 이식과 기능 연결 (12/05)

> 브랜치 `design/frontend-takeover`(develop `f5b2337`에서 분기). **main에 반영하지 않았고 라이브 사이트에도 배포하지 않았어요.**
> 라이브 반영은 ① 실제 서버(BE) 연결 확인 ② 개발자 코드 리뷰가 끝난 뒤에 해 주세요.
> **12/05 저녁 업데이트:** 위 작업(PR #43)은 팀이 develop·main에 병합했어요. 그 뒤 작업은 브랜치 `feat/261205`(develop `3d8c798`에서 분기)에 있고 [0절](#0-1205-저녁-추가-작업-feat261205)에 정리했어요.
> 디자인 기준은 디자이너 퍼블리싱 원본(`mac-web`)이에요. 화면 규칙은 [design-system/DESIGN.md](design-system/DESIGN.md)에 있어요.

커밋은 팀 규칙(`style:` · `feat:` · `fix:` · `docs:`)대로 나눴어요. 1~3이 처음 작업, 4~6이 12/05 리뷰 반영이에요.

| 순서 | 커밋 | 들어 있는 것 |
| --- | --- | --- |
| 1 | style: 디자인 이식 | 퍼블리싱 화면·부품(`components/ui`, `page`, `sections`, `mock`, `fx`), 문구(`content/*`), 화면용 lib, 팀 화면 다시 입히기, 공통 부품(Toast·Spinner·위험 버튼), 새 페이지 등록·옛 주소 이동(`lib/seo`, `next.config.ts`), `motion` 추가, lint 정리 |
| 2 | feat: 기능 연결 | `lib/session.ts`(화면 ↔ 팀 기능), 로그인·가입(인증코드)·소셜·비밀번호 찾기 연결, 마이페이지(예시 데이터 삭제), 저장 결과 안내·편집 상태 저장, 비회원 저장 보류(`lib/storage-keys`) |
| 3 | docs: 문서 | 이 문서, `CLAUDE.md`, `docs/EH_TODO.md`, `docs/design-system/DESIGN.md` |
| 4 | style: 위험 버튼 대비 | `--color-bg-danger`(red-700) 토큰, 위험 버튼·마이페이지 삭제 확인 버튼 |
| 5 | fix: 예전 저장 차트 호환 | `lib/session.ts` — 옛 차트 설정 되살리기, 목록에 안 보이는 차트를 삭제에서 보호 |
| 6 | docs: 리뷰 반영 | 경고 목록, 저장 호환성, 위험 버튼(이 문서·`EH_TODO`·`CLAUDE.md`·`DESIGN.md`) |

커밋 1은 로그인·저장을 퍼블리싱 원본(브라우저 예시)대로 담고 있어서 lint 오류가 1개 있어요(`MyPage.tsx` 예시 데이터를 합치는 effect).
커밋 2에서 그 코드가 빠지며 없어져요. 타입 검사와 빌드는 두 커밋 모두 따로 통과해요.

---

## 0. 12/05 저녁 추가 작업 (`feat/261205`)

develop `3d8c798`(팀 QA 반영까지)에서 분기했어요. 퍼블리싱 원본(`mac-web`)에도 같은 화면·문구를 넣어 두었어요.

| 순서 | 커밋 | 들어 있는 것 |
| --- | --- | --- |
| 1 | feat: 대학생 타깃 라이팅 | `content/common.ts` · `content/home.ts` · `content/pages.ts`(튜토리얼 · 이용 방법 문구 포함), `lib/chartCatalog.ts`(28종 설명 · 활용 예시), `lib/seo.ts`(설명 · 공유 그림 alt), `app/opengraph-image.tsx` |
| 2 | fix: 팀 화면 · 오류 문구 | 아래 표의 팀 파일 7개 — **사용자에게 보이는 문자열만**(JSX 줄 바꿈 `<br />` 포함). 조건 · 흐름 · API 호출은 그대로예요 |
| 3 | feat: 시작하기 튜토리얼 | `components/page/StartTutorial.tsx`(새 파일), `StartFlow.tsx`(1단계 '튜토리얼 보기' 버튼), `app/usage/page.tsx`('이용 방법 알아보기' 구간), `app/globals.css`(토큰 `--tutorial-*` · `.tuto-canvas`) |
| 4 | style: 홈 목업 탭 | `components/mock/HeroAppMock.tsx` — '차트 \| 데이터셋' 탭 글자를 칸 가운데로 |
| 5 | docs: 이 문서 | 0절 추가, 2절 · 3-3절 설명 고침 |

### 0-1. 시작하기 튜토리얼

- **어디서**: `/start` 1단계 아래 '튜토리얼 보기' → 창(`role="dialog"`, `aria-modal`, Esc로 닫힘, 닫으면 버튼으로 초점 복귀). `/usage`의 '이용 방법 알아보기'는 같은 부품을 창 없이(`inline`, `role="region"`) 페이지 안에 넣었어요.
- **동작**: 5단계(파일 올리기 → 데이터 확인하기 → 차트 선택하기 → 차트 편집하기 → 다운로드하기) 자동 재생 · 멈춤 · 이전 · 다음. 페이지 안에 넣은 쪽은 화면에 35% 이상 보일 때만 재생하고, 마지막 '직접 해 보기'는 `/start`로 가요.
- **움직임 줄이기**: `prefers-reduced-motion`이면 자동 재생 없이 각 단계의 완성 장면만 보여요(`lib/reduced-motion.ts`).
- **새 토큰**: `--tutorial-w`(창 최대 폭) · `--tutorial-steps-w`(= `--feature-list-w`) · `--tutorial-ratio`(8/5) · `--tutorial-screen-w`(낮은 창에서 화면 폭 줄이기). `.tuto-canvas`는 그림 판 안 글자 · 머리 높이를 1280px 노트북 값으로 고정해요.
- 그림 속 시작 화면 제목은 `<p>`예요(페이지 `<h1>`은 하나만).
- **팀 새로고침 복원과 합침**: develop의 `StartFlowInner`(시작하기 단계 복원)에 튜토리얼 상태 한 줄만 더했어요. 복원된 2 · 3단계에서는 버튼이 보이지 않아요(1단계 전용).

### 0-2. 라이팅

대학생이 가진 데이터로 차트를 만들고 **원하는 부분을 직접 편집 · 바로 확인**한다는 방향으로 소개 화면 문구를 바꿨어요. 기능 화면(시작하기 · 편집 · 마이페이지 · 오류)은 용어만 통일했어요.

- 핵심 문구(확정): "가지고 있는 데이터로 차트를 만들고, / 원하는 부분을 직접 편집해 보세요." — 홈 첫 화면 · 푸터.
- 용어: 차트(기능 · 버튼) / 그래프(소개), 바꾸기(개별 설정) / 편집(차트 전체) / 수정(데이터 · 오류) / 변경(계정), 삭제(저장한 것) / 제거(지금 작업에서 빼기), 인증코드(붙여 씀).
- 홈 FAQ에 "발표 자료에 차트를 넣을 수 있나요?"를 더해 8개가 됐어요.
- 문구 전체 목록(ID · 전 · 후)은 디자이너가 따로 가지고 있어요(「MAC 라이팅 적용본 v2」).

### 0-3. 팀 파일에서 바꾼 문자열

| 파일 | 전 | 후 |
| --- | --- | --- |
| `lib/auth-api.ts` | 인증 코드가 올바르지 않아요. | 인증코드가 맞지 않아요. 다시 확인해 주세요. |
| `lib/email-verification.ts` | 잠시 후에 다시 보낼 수 있어요. (n초) | n초 후에 다시 보낼 수 있어요. |
| 〃 | 브라우저 저장소를 쓸 수 없어 인증코드를 만들지 못했어요. | 인증코드를 만들지 못했어요. 브라우저 설정을 확인한 뒤 다시 시도해 주세요. |
| 〃 | 너무 많이 틀렸어요. 새 코드를 받아 주세요. | 인증코드 입력 횟수를 초과했어요. 새 코드를 받아 주세요. |
| 〃 | 5번 틀려서 코드를 폐기했어요. 새 코드를 받아 주세요. | 인증코드를 5번 잘못 입력했어요. 새 코드를 받아 주세요. |
| 〃 | 코드가 맞지 않아요. (n번 남았어요) | 인증코드가 맞지 않아요. n번 더 입력할 수 있어요. |
| `lib/api-client.ts` | 요청을 처리하지 못했어요. | 요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요. |
| `lib/saved-sync.ts` | 서버에는 아직 폴더의 첫 차트만 저장할 수 있어요. 이 기기에는 저장했어요. | 서버에는 데이터셋의 첫 번째 차트만 저장할 수 있어요. 이 브라우저에는 저장했어요. |
| 〃 | 다른 곳에서 먼저 저장한 내용이 있어요. 이 기기에는 저장했어요. | 다른 곳에서 먼저 저장한 내용이 있어요. 이번 변경 내용은 이 브라우저에 저장했어요. |
| 〃 | 서버에 저장하지 못했어요. | 서버에 저장하지 못했어요. 잠시 후 다시 시도해 주세요. |
| `components/reset-password-form.tsx` | 안내 · 코드 보낸 뒤 안내 · 확인 입력칸 · 버튼 · 알림 · 오류 | 가입한 이메일 주소를 입력하면 인증코드를 보내 드려요. / 소셜 로그인 계정은 비밀번호를 재설정할 수 없어요. · 입력한 이메일: {이메일} / 가입한 이메일 주소라면 인증코드가 도착해요. · 새 비밀번호 다시 입력 · 비밀번호 변경하기(변경 중…) · 비밀번호를 변경했어요… · 비밀번호를 변경하지 못했어요… |
| `components/withdraw-form.tsx` | 안내 · 취소 링크 · 오류 | 탈퇴 안내 두 줄로(**내용 그대로, 3개월 정책은 팀 확인 필요**) · 마이페이지로 돌아가기 · 탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요. |
| `components/social-callback.tsx` | 처음 로그인 약관 안내 · 실패 버튼 | {서비스} 계정으로 가입하려면 아래 약관에 동의해 주세요. · 홈으로(팝업이면 '창 닫기' 그대로) |

`lib/api-client.ts`의 `API_BASE`가 없을 때 처리는 develop의 `0461246`(운영 관련 수정)이 바꾼 그대로 두었어요(이 브랜치에서 손대지 않음).

### 0-4. 확인한 것

- `npm run lint`(오류 0 · 경고 1, 6절과 같은 이유) · `npx tsc --noEmit` · `npm run build` · `npm start` 뒤 `npm run seo:check` 통과.
- 28종 E2E(mock): 시작하기에서 생성 → 편집 → 저장 → JPG · PNG · TIFF · CSV 다운로드 → 마이페이지에서 다시 열기. 테스트가 같은 탭에서 시작하기를 다시 열 때는 develop의 복원 키(`mac-studio:start-draft`)를 지우고 시작해요.
- 튜토리얼: `/start` 창 열기 · Esc 닫기, 파일을 올려 2단계로 간 뒤 새로고침해도 2단계 유지(버튼 숨김), `/usage` 페이지 안 재생, 페이지 오류 0.
- 화면 캡처: 1440 · 1288×694 · 768 · 390px, 밝은 · 어두운 모드, 움직임 줄이기.

### 0-5. 아직 정하지 않은 것(문구로 단정하지 않았어요)

- 홈 개인정보 구간 · FAQ의 "서버로 전송하지 않아요"와 서버 저장(`mirrorToServer`)이 맞는지, 데이터 삭제 · 90일 보관 안내.
- 탈퇴 후 재가입 제한: 화면은 "3개월", 약관은 기간 없이 "다시 가입할 수 없어요".
- 엑셀 파일은 첫 번째 시트만 읽는다는 안내를 넣을지.
- 다크 모드 안내의 "1024px 이상" 조건(편집 화면에서 1024px보다 좁으면 모드 버튼이 숨겨져요).

---

## 1. 전체 작업 내용

- **화면 이식(퍼블리싱과 같게)**: 홈 `/`, 스튜디오 소개 `/studio`, 차트 목록 `/charts`, 데이터 형식 `/guide/data`, 이용 안내 `/usage`,
  로그인 `/login`, 회원가입 `/signup`, 마이페이지 `/mypage`, 시작하기 `/start`(파일 올리기 → 데이터 확인 → 차트 고르기 → 편집).
  약관 `/terms`, 개인정보 `/privacy`는 퍼블리싱 틀에 **팀이 쓴 본문**을 그대로 넣었어요.
- **팀 화면을 디자인 시스템 부품으로 다시 입힘**(로직은 그대로): 비밀번호 재설정 `/reset-password`, 회원 탈퇴 `/withdraw`,
  소셜 로그인 팝업 `/auth/callback/[provider]`·`/auth/mock/[provider]`, 404, 확인 창(`components/confirm-dialog.tsx`).
- **디자인 시스템에 없던 공통 부품 3개**를 토큰으로 만들었어요: 알림 `components/ui/Toast.tsx`, 불러오는 중 `components/ui/Spinner.tsx`,
  위험 버튼 `Button variant="danger"`.
- **팀 기능 연결**: 화면은 `lib/session.ts` 한 곳만 부르고, 그 안에서 팀의 `lib/auth*`, `lib/email-verification`, `lib/social-auth`,
  `lib/saved*`를 그대로 써요. 팀 기능·API 코드는 고치지 않았어요(아래 2절).
- **회원가입에 이메일 인증코드 단계**를 넣었어요(서버 규칙: 이메일 인증 후 가입). 문구는 팀 문구 그대로예요.
- **마이페이지 예시 데이터 삭제**: 실제로 저장한 것만 보여요(팀 원칙 '화면에 거짓 없애기').
- **편집 상태 저장**: 저장한 차트를 다시 열면 색·배경·행 범위·정렬·개수까지 저장할 때 그대로 열려요(6절 6번).
- **옛 주소 이동**(`next.config.ts`): `/guide` → `/guide/data`, `/pricing` → `/usage`, `/studio/editor`·`/studio/loading` → `/start`.
- **위험 버튼 대비 4.5:1 이상**: 새 토큰 `--color-bg-danger`(red-700) — 탈퇴·삭제 확인 버튼 5.26:1(6절 5번).
- **예전에 저장한 차트 호환**: 옛 편집 화면에서 저장한 차트의 행·정렬·부제목 등을 되살리고, 목록에 안 보이는 차트가 삭제에 휩쓸리지 않게 했어요(6절 7번).
- **lint 정리**: 오류 0, 경고 1(이유는 6절).

## 2. 기존 기능 유지 및 연결 현황

팀 기능 파일(`lib/auth*.ts`, `lib/api-client.ts`, `lib/email-verification.ts`, `lib/social-auth.ts`, `lib/saved*.ts`, `lib/chart-spec.ts`,
`components/session-restore.tsx`, `components/storage-cleanup.tsx`, `components/analytics.tsx`, `app/auth/**/page.tsx`)은 **한 줄도 바꾸지 않았어요.**
(12/05 저녁 `feat/261205`에서 이 중 `lib/auth-api.ts` · `lib/api-client.ts` · `lib/email-verification.ts` · `lib/saved-sync.ts`의 **오류 문자열만** 바꿨어요 — 0-3절.)

| 기능 | 팀 코드(그대로) | 화면에서 부르는 곳 | 상태 |
| --- | --- | --- | --- |
| 이메일 로그인 | `lib/auth-api` `emailLogin` → `lib/auth` `login` | `components/page/AuthForm.tsx` | 연결됨 |
| 회원가입 + 이메일 인증 | `lib/email-verification` `sendVerificationCode`·`verifyCode`·`takeVerificationToken`, `lib/auth-api` `emailSignup` | `AuthForm.tsx`(인증코드 단계) | 연결됨 |
| 소셜 로그인(구글·카카오·네이버) | `lib/social-auth` `startSocialLogin`, 팝업 `app/auth/**` | `AuthForm.tsx` 아이콘 버튼 | 연결됨 |
| 로그인 유지 | `components/session-restore.tsx`, `lib/auth-api` `restoreSession` | `app/layout.tsx`, `AuthForm.tsx` | 그대로 |
| 로그아웃 | `lib/auth` `logout` | 마이페이지 '로그아웃' | 연결됨 |
| 비밀번호 재설정 | `components/reset-password-form.tsx` | `/reset-password`, 로그인 '비밀번호 찾기' | 로직 그대로, 겉모습만 |
| 회원 탈퇴 | `components/withdraw-form.tsx`, `confirm-dialog.tsx` | `/withdraw` | 로직 그대로, 겉모습만 |
| 차트 저장 | `lib/saved`(`mac-studio:saved:v3:<user>`, 90일), mock이 아니면 `lib/saved-sync` `mirrorToServer` | 편집 화면 '저장' → `saveChart` | 연결됨 |
| 저장 공간 제한 | `lib/saved` `overStorageLimit` | 저장 실패 안내(`editor.saveFull`) | 연결됨 |
| 저장 목록·삭제 | `lib/saved` `useSaved`·`writeSaved` | 마이페이지 | 연결됨(삭제는 서버 API가 없어 이 브라우저에서만) |
| 비회원 저장 → 가입 후 자동 저장 | sessionStorage `PENDING_SAVE_KEY`(`lib/storage-keys`) | `holdPending` / `flushPending` | 연결됨 |
| 다운로드(JPG·PNG·TIFF·CSV) | 브라우저 안에서 처리(`lib/exportChart`, 퍼블리싱 코드) | 편집 화면 '다운로드' | 서버와 무관 |
| 검색 설정 | `lib/seo`, `app/robots.ts`, `app/sitemap.ts` | `/start` noindex 추가 | `npm run seo:check` 통과 |
| 저장소 정리·분석 | `components/storage-cleanup.tsx`, `components/analytics.tsx` | `app/layout.tsx` | 그대로 |

저장된 차트는 팀의 `ChartSpec`(BE `figure`) 형식 그대로예요. 차트 종류는 카탈로그의 한글 이름, 화면이 고른 열은 `labelCol`·`valueCol`·`extraCols`·`xCol`… 에 들어가요.

## 3. 새로 추가하거나 바꾼 UI

### 3-1. 공통 부품(디자인 시스템 토큰만 사용)

| 부품 | 파일 | 쓰는 토큰 | 메모 |
| --- | --- | --- | --- |
| 알림 Toast | `components/ui/Toast.tsx` + `app/globals.css` `.mac-toast*` | `--color-bg-primary`, `--color-text-primary`, `--color-border-default`, `--radius-md`, `--shadow-float`, `--font-sans` | sonner를 감쌌어요(팀이 쓰던 라이브러리·위치·시간 그대로: 왼쪽 아래, 3초, 2개까지). `data-theme`을 따라 밝은/어두운 모드가 바뀌어요. 팀의 `components/app-toaster.tsx`는 지우지 않고 남겨 뒀어요(지금은 안 씀). |
| 불러오는 중 Spinner | `components/ui/Spinner.tsx` | `--icon-md`, `--icon-lg`, `--control-sm`, `--color-border-default`, `--color-bg-brand`, `rounded-pill` | `label`을 주면 `role="status"`와 화면 낭독용 글이 붙어요. 움직임 줄이기 설정에서는 돌지 않아요. |
| 위험 버튼 | `Button variant="danger"`, 마이페이지 삭제 확인 버튼 | `--color-bg-danger`(= `--color-red-700` `#d22030`), `--color-text-on-brand` | 탈퇴·삭제 확인에만 써요. 흰 글자 대비 **5.26:1**(밝은·어두운 모드 같음). 처음 값 `#f04452`(red-500)는 3.7:1이라, 같은 토스 빨강 단계에서 4.5:1을 넘는 첫 단계(red-700)를 새 토큰으로 넣었어요(red-600 `#e42939`는 4.49:1). 오류 글자·테두리(`--color-status-error`)는 그대로예요. |

### 3-2. 다시 입힌 팀 화면

| 화면 | 바뀐 것 | 로직 |
| --- | --- | --- |
| 비밀번호 재설정(3단계) | 로그인 화면과 같은 틀(`AuthLayout`), DS 입력칸·버튼 | 그대로 |
| 회원 탈퇴 + 확인 창 | 같은 틀, 탈퇴 버튼 = 위험 버튼 | 그대로 |
| 소셜 팝업(진행 중·약관 동의·오류) | Spinner, DS 버튼·체크 | 그대로 |
| 소셜 데모 화면(mock) | DS 입력칸·버튼 | 그대로 |
| 404 | 퍼블리싱 머리·꼬리(`PageShell`), DS 버튼 | 없음 |

밝은·어두운 모드 × 390·768·1440px에서 모두 캡처해 확인했어요(가로 넘침 0, 페이지 오류 0).

### 3-3. 문구(MAC 말투·용어로 맞춤)

| 위치 | 전 | 후 |
| --- | --- | --- |
| 재설정 — 이메일 오류 | 이메일 형식을 확인해 주세요. | `authPage.email.invalid`(로그인·가입과 같은 문장) |
| 재설정 — 비밀번호 불일치 | 비밀번호가 서로 달라요. | `authPage.confirm.mismatch`(가입과 같은 문장) |
| 재설정 — 입력칸 | 이메일 / 새 비밀번호 (8자 이상) / 새 비밀번호 확인 | 이메일 주소 / 새 비밀번호 8자 이상 입력 / 새 비밀번호 재입력 |
| 탈퇴 완료 알림 | …이용해 주셔서 감사합니다. | …이용해 주셔서 감사해요. |
| 소셜 약관 | (필수) …에 동의해요 / 동의하고 시작 | [필수] … 동의 / 동의하고 시작하기 |
| 404 버튼 | 차트 만들러 가기 | 시작하기 |

**바꾸지 않은 것(팀 확인 필요)**: 탈퇴 안내 같은 정책 문장, 그리고 `lib/` 안 메시지(`lib/auth-api`의 "인증 코드…" 띄어쓰기,
`lib/saved-sync`, `lib/email-verification`). 화면은 '인증코드'로 붙여 쓰는데 lib 메시지는 '인증 코드'라서 한쪽으로 맞추면 좋아요.
→ 12/05 저녁 `feat/261205`에서 lib 메시지를 '인증코드'로 맞추고 문장을 다듬었어요(0-3절). 탈퇴 정책 문장은 내용 그대로예요.

## 4. 테스트 완료 항목 (mock 모드, `NEXT_PUBLIC_IS_MOCK=true`)

| 항목 | 방법 | 결과 |
| --- | --- | --- |
| 퍼블리싱과 같은지 | 9개 페이지 × 밝은·어두운 × 1440·768·390px, 마크업 비교(React id만 정규화) + 전체 화면 픽셀 비교 | 54가지 중 마크업 같음 48, 다른 6가지는 모두 의도한 1곳(로그인 '비밀번호 찾기'가 `/reset-password` 링크). 픽셀 차이는 가장 큰 것이 13px(0.000%, 안티에일리어싱) |
| 차트 28종 | 시작하기에서 생성 → 부제목 편집 → 저장 → JPG·PNG·TIFF·CSV 다운로드(파일 머리 바이트까지) → 마이페이지에서 다시 열어 같은 차트인지 | 아래 4-1 |
| 계정 흐름 | 가입(인증코드) → 저장 → 마이페이지 → 차트 삭제 → 로그아웃 → 로그인, 비회원 저장 → 가입 후 자동 저장, 비밀번호 재설정 3단계, 탈퇴 | 통과 |
| 빈 상태 | 저장한 것이 없는 마이페이지 | '아직 저장한 데이터셋이 없어요' + 차트 만들기 |
| 파일 오류 | 표가 아닌 파일(.txt), 빈 CSV, 머리글만 있는 CSV | 각각 안내 문장, '다음' 막힘 |
| 서버에 닿지 않을 때 | 실제 서버 모드로 빌드(`NEXT_PUBLIC_IS_MOCK=false`, 닿지 않는 `NEXT_PUBLIC_API_BASE`) 후 확인 | 아래 4-2 |
| 위험 버튼 대비 | 탈퇴·마이페이지 삭제 확인 버튼의 실제 바탕·글자 색을 브라우저에서 읽어 계산(밝은·어두운) | 5.26:1(4곳 모두) |
| 예전에 저장한 차트 | 옛 편집 화면 형식(`editor` 없음, 옛 색·글꼴 칸 있음)의 차트 3개를 저장소에 넣고 마이페이지 → 열기 → 다시 저장 → 다른 차트 삭제 | 6절 7번 결과대로 |
| 개발 모드 경고 | 16개 페이지를 열고 홈은 끝까지 스크롤하며 콘솔 경고·오류 수집 | 6절 4번 표 |
| 코드 검사 | `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run seo:check` | lint 오류 0·경고 1, 타입 통과, 빌드 통과, SEO 통과 |

### 4-1. 차트 28종

28종 모두 통과했어요(실패 0, 콘솔 오류 0). 다운로드 파일은 이름·크기와 파일 머리 바이트(JPG `FFD8FF`, PNG `89504E47`)까지 확인했고,
마이페이지에서 다시 열었을 때 차트 그림(svg)이 저장 전과 글자 하나까지 같았어요(React id만 정규화). 테스트 데이터는 예시 CSV 16개 중 그 차트를 고를 수 있는 파일이에요(시점·여러 숫자 열이 필요한 차트는 그 모양의 파일로).
세계 지도는 위 표에서 나라 이름이 없는 데이터(빈 지도)로 돌았고, 나라 이름 데이터(`countries.csv`)로 한 번 더 돌려 나라별 색칠·저장·다운로드·다시 열기까지 통과했어요.

| 차트 | 테스트 데이터 | 생성 | 편집(부제목) | 저장 | JPG·PNG·TIFF·CSV | 다시 열기 |
| --- | --- | --- | --- | --- | --- | --- |
| 막대 차트 | `cash_flow.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 그룹 막대 차트 | `channel_visitors.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 누적 막대 차트 | `channel_visitors.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 100% 누적 막대 차트 | `channel_visitors.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 오차 막대 차트 | `cash_flow.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 폭포 차트 | `cash_flow.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 선 차트 | `monthly_traffic.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 면적 차트 | `monthly_visitors.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 누적 면적 차트 | `channel_visitors.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 히스토그램 | `cash_flow.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 밀도 그래프 | `cash_flow.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 박스 플롯 | `cash_flow.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 바이올린 플롯 | `cash_flow.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 스트립 플롯 | `cash_flow.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 히트맵 | `cash_flow.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 레이더 차트 | `channel_visitors.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 세계 지도 단계구분도 | `cash_flow.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 바 차트 레이스 | `channel_visitors.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 파레토 차트 | `channel_share.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 원형 차트 | `channel_share.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 도넛 차트 | `channel_share.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 트리맵 | `channel_share.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 선버스트 차트 | `channel_share.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 산점도 | `channel_visitors.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 버블 차트 | `channel_visitors.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 상관 행렬 그래프 | `channel_visitors.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 생키 다이어그램 | `hierarchy.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |
| 간트 차트 | `schedule.csv` | 통과 | 통과 | 통과 | 통과 | 같은 그림 |

### 4-2. 서버에 닿지 않을 때(실제 서버 모드)

| 화면 | 보이는 것 |
| --- | --- |
| 로그인·회원가입(코드 보내기)·비밀번호 재설정 | "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요." 버튼은 다시 누를 수 있게 돌아와요. |
| 저장(로그인 표시가 남은 브라우저) | 이 브라우저에는 저장되고("차트를 저장했어요"), 서버 전송 실패는 알림으로 같은 문장이 떠요(`lib/saved-sync`). |
| 소셜 로그인 | 로그인 키(`NEXT_PUBLIC_*_CLIENT_ID`)가 없으면 데모 화면이 떠요. 키를 넣은 뒤 실제 화면은 확인하지 못했어요. |
| 페이지 오류 | 0 |

## 5. 실제 서버 연결 후 테스트할 항목

mock에서는 서버가 없어서 확인하지 못한 것들이에요. BE 연결 후 테스트 사이트에서 확인해 주세요.

- [ ] 이메일 가입: 인증코드 메일이 실제로 오는지, 틀린 코드·만료 코드·다시 받기 30초 제한.
- [ ] 로그인 / 새로고침 후 로그인 유지(refresh 쿠키) / 로그아웃 뒤 다른 탭.
- [ ] 소셜 로그인 3종: 실제 키로 팝업 → 약관 동의 → 로그인, 팝업을 닫았을 때, 이메일 없는 카카오 계정.
- [ ] 비밀번호 재설정: 메일 코드 → 새 비밀번호 → 다른 기기 로그아웃.
- [ ] 탈퇴: 비밀번호 확인 → 3개월 재가입 제한 안내.
- [ ] 저장 서버 반영: `POST /datasets`, `PATCH /charts/{id}`에 `figure`(ChartSpec)가 1MB 안에 들어가는지. **이번에 `figure.editor`(편집 상태)가 추가됐어요** — 서버가 모르는 필드를 지우지 않고 그대로 돌려주는지 확인해 주세요.
- [ ] 다른 기기·브라우저에서 저장 목록을 서버에서 받아오는지(지금 목록은 이 브라우저 저장소 기준).
- [ ] 차트 삭제: 서버 삭제 API가 없어 이 브라우저에서만 지워져요(서버에는 남음).
- [ ] 업로드 제한(비회원 5MB·회원 10MB)과 저장 공간 30MB가 서버 규칙과 같은지.
- [ ] 예전에 저장한 차트: 서버에 남은 옛 `figure`를 다른 기기에서 받아 열기·다시 저장(6절 7번).
- [ ] 쿠키 도메인: 사이트와 API가 다른 도메인이면 refresh 쿠키가 안 실려요([BE_INTEGRATION.md](BE_INTEGRATION.md)).

## 6. 개발자 리뷰가 필요한 항목

1. **라이브러리 추가: `motion` 12.43.0(MIT)** — 홈의 스크롤 연출 4곳(`StoryScroll`, `AllFeatures`, `ChartShowcase`, `Privacy`)과 `lib/motion.ts`가 써요.
   쓰는 기능은 스크롤 진행도(`useScroll`), 진행도 → 위치·투명도 변환(`useTransform`, `transform`), 값 구독(`useMotionValue`, `useMotionValueEvent`), `motion.*` 요소, `animate()`예요.
   - 팀 의존성(d3-geo, lucide-react, sonner …)에는 움직임 라이브러리가 없어요.
   - CSS 스크롤 애니메이션(`animation-timeline`)은 고정(sticky) 구간 안 진행도 계산과 단계 전환을 같은 곡선으로 낼 수 없고, 브라우저 지원도 고르지 않아요.
   - 직접 `requestAnimationFrame`으로 다시 짜면 퍼블리싱과 움직임 타이밍이 달라져요(디자인 조건: 인터랙션까지 같게).
   - 그래서 원본 그대로 넣었어요. 홈 첫 화면 밖에서만 쓰여요.
2. **lint 우회 10곳 → 9곳은 원인을 고쳤어요(화면 결과 같음)**

   | 파일 | 규칙 | 처리 |
   | --- | --- | --- |
   | `components/ui/ThemeToggle.tsx` | immutability | `dataset` 대입 → `setAttribute("data-theme")` |
   | `components/ui/GlassPie.tsx` | set-state-in-effect | 움직임 줄이기 설정을 `lib/reduced-motion.ts`(useSyncExternalStore)로 읽기 |
   | `components/ui/GlassPie.tsx` | immutability | 각도 누적 변수 → 경계 배열을 먼저 계산 |
   | `components/ui/Reveal.tsx` | refs | `createElement` → 태그 변수(`As`)로 렌더 |
   | `components/page/DataChart.tsx` ×2 | immutability | 파레토 누적합·파이 각도를 배열로 먼저 계산 |
   | `components/mock/TossChart.tsx` | immutability | 파이 각도를 배열로 먼저 계산 |
   | `components/page/EditorTool.tsx` | set-state-in-effect | 색 고르기 시작 색을 `useSyncExternalStore`로 읽기 |
   | `components/page/EditorTool.tsx` | use-memo | 열 목록을 문자열 키(`vcsKey`)로 의존성에 넣기 |
   | `components/sections/Onboarding.tsx` | set-state-in-effect | **1줄 남김**: 연출을 다시 시작할 때 진행도를 0으로 되돌리는 `setT(0)`이 연출이 시작되는 같은 프레임에 들어가야 해요. 파생 값으로 바꾸면 첫 프레임이 한 박자 늦어져 퍼블리싱과 달라져요. |

   그 밖에 남은 `eslint-disable`은 원래 있던 것 3줄이에요: `EditorTool.tsx` exhaustive-deps(원본), `FinalCta.tsx` img(크기별 webp 직접 사용, 원본), `components/social-callback.tsx` exhaustive-deps(팀 원본).
   쓰이지 않던 disable 주석 2개(`components/ui/Dropdown.tsx`, `app/opengraph-image.tsx`)는 지웠어요.
3. **사용하지 않는 변수 경고 12개 정리(동작 같음)**: `app/login`·`signup`·`mypage`·`start` 페이지의 안 쓰는 import, `ChartCatalog`의 `NEEDS`,
   `DataChart`의 `MAX_ITEMS`·`niceStep`·`colors`, `content/pages.ts` `dupLabels.title`의 안 쓰는 인자 등.
   **남은 경고 1개**: `MyPage.tsx`의 `window.location.href = "/start"`. 퍼블리싱 원본 그대로예요 — 새 파일 올리기에서 편집 상태를 전부 비우려고 페이지를 새로 불러와요.
4. **경고 목록(개발자 검토용, 고치지 않음)** — 16개 페이지를 개발 모드로 열고 홈은 끝까지 스크롤하며 모았어요.

   | 어디서 | 경고 | 원인 | 제안 |
   | --- | --- | --- | --- |
   | `motion`(홈 스크롤 연출) | **없음** | — | 스크롤 위치 계산 경고(부모 `position`)·움직임 줄이기 관련 경고 모두 나오지 않았어요. 라이브러리 추가 자체만 리뷰해 주세요(1번). |
   | 팀 코드 `app/auth/callback/[provider]/page.tsx`, `app/auth/mock/[provider]/page.tsx` | `Route "/auth/…/[provider]": Next.js encountered URL data during prerendering or a navigation. params or searchParams accessed outside of <Suspense> may prevent the navigation from being instant…` (개발 모드 화면 왼쪽 아래 'Insight' 배지로도 보여요) | 페이지가 `<Suspense>` 밖에서 `await params`를 읽어요. Next 16 `cacheComponents`의 즉시 이동 검사예요. 동작·빌드에는 문제없어요. | 본문을 `<Suspense fallback={…}>`로 감싸거나, 팝업이라 즉시 이동이 필요 없으니 `export const instant = false`(`node_modules/next/dist/docs/01-app/02-guides/instant-navigation.md`) |
   | 퍼블리싱 코드 `components/page/MyPage.tsx` | lint 경고 `no-location-assign-relative-destination` | 새 파일 올리기에서 편집 상태를 모두 비우려고 페이지를 새로 불러와요(원본 그대로). | `router.push("/start")`로 바꾸려면 편집 상태 초기화를 따로 넣어야 해서 그대로 뒀어요. |
   | 404 페이지 | `Failed to load resource: 404` | 없는 주소라 정상이에요. | — |

5. **위험 버튼 대비 — 고침**: 처음 `#f04452` 3.7:1 → `--color-bg-danger`(`#d22030`) **5.26:1**(3-1). 마이페이지 삭제 확인 버튼도 같은 토큰으로 바꿔서 퍼블리싱 원본(mac-web)과 이 버튼 색만 달라요. **디자이너 원본에도 같은 토큰을 반영해 주세요.**
6. **편집 상태 저장(`figure.editor`)**: `lib/session.ts`가 ChartSpec에 `editor`(색·배경·행·정렬·개수 등)를 함께 넣고, ChartSpec에 같은 뜻의 칸(`subtitle`, `footer`, `legend`, `rowMode`, `sort`, `topN`, `errorCol` …)도 채워요.
   팀의 `normalizeChart`가 모르는 필드를 남겨 두는 것을 확인했어요.
7. **예전에 저장한 차트(12/05 전, 옛 편집 화면)의 호환성 — 확인 필요**
   옛 형식 차트를 저장소에 직접 넣어 확인했어요(`editor` 없음, 옛 색 `#123456`·글꼴·글자 크기, 행 직접 선택 1·2·4, 큰 값 순, 2개만, 부제목·출처, 모르는 종류 1개).

   | 항목 | 결과 |
   | --- | --- |
   | 마이페이지 목록 | 28종 이름이 팀 카탈로그와 같아서 그대로 보여요. 카탈로그에 없는 종류(손상·옛 이름)는 목록에 안 보여요. |
   | 다시 열기 | 두 편집 화면이 함께 쓰는 설정은 ChartSpec 칸에서 되살려요: 부제목, 출처(`footer`), 범례, 축 글자 방향, 점 이름, 레이스 막대 수, 행 범위/직접 선택, 정렬, 상위 N개, ± 열. **옛 편집 화면에만 있던 모양(색 hex, 글꼴, 글자 크기·굵기, 여백, 막대 너비·명암, 항목별 색 `sliceColors`, 히스토그램 구간 등)은 새 편집 화면에 같은 칸이 없어 기본값으로 열려요.** |
   | 다시 저장 | 새 형식(`editor` 포함)으로 바뀌고, 위 옛 모양 칸은 새 기본값으로 덮여요(예: `color` `#123456` → `#9441D8`). 사용자에게 따로 알리지 않아요. |
   | 다른 차트 삭제 | 목록에 안 보이는 차트도 그대로 남아요(처음에는 함께 지워지는 문제가 있어 `setSaved`를 고쳤어요). 폴더를 지우면 함께 지워져요. |
   | 서버에 있는 옛 차트 | 확인 못 함. 다른 기기에서 받아온 옛 `figure`도 같은 규칙으로 읽히는지, `figureSchemaVersion`(현재 1)을 올려야 하는지 BE와 확인해 주세요. |

   확인해 주세요: 옛 모양을 잃는 것을 받아들일지(안내 문구를 넣을지), 옛 색 hex를 새 팔레트로 옮기는 변환이 필요한지.

8. **옛 화면 코드는 지우지 않았어요**: `components/home/*`, `components/site-header.tsx`, `site-footer.tsx`, `components/charts/*`, `components/theme-toggle.tsx`, `components/app-toaster.tsx`,
   옛 라우트(`app/guide/page.tsx`, `app/studio/editor/*`, `app/studio/loading/*`, `app/mypage/layout.tsx`)는 그대로 있어요.
   옛 라우트는 `next.config.ts`의 이동 규칙 때문에 열리지 않아요. 빌드되도록 `lib/seo.ts` `SITE_PAGES`에 색인 제외(`index: false`)로 남겨 뒀고, `app/robots.ts`는 팀 원본 그대로예요.
   팀 리뷰 후 파일과 이 항목을 함께 지워 주세요.
   바뀐 것은 아이콘 하나예요: `app/favicon.ico`(예전 파란 막대 아이콘) → `app/icon.svg`(공식 MAC 심볼).
9. **로고 파일 이름**: 퍼블리싱은 `Logo.tsx`, 팀은 `logo.tsx`예요. 대소문자만 다른 이름 바꾸기는 macOS git에 기록되지 않아 Linux 빌드(GitHub Actions)에서 깨질 수 있어서 **팀 이름 `logo.tsx`를 유지**하고 import만 맞췄어요. `WORDMARK`도 예전처럼 export해요.
10. **퍼블리싱과 코드가 다른 파일(화면은 같음)**: 위 lint 정리 파일들, 로고 import 6곳, `AuthForm.tsx`(팀 로그인·인증 연결), `MyPage.tsx`(저장 목록 연결·예시 데이터 삭제·삭제 확인 버튼 색 `bg-danger`), `EditorTool.tsx`(저장·편집 상태),
   `content/pages.ts`(연결용 문구), `lib/chartColumns.ts`(날짜 읽기 = `lib/table-dates.ts`, 팀의 `lib/dates.ts`와 이름이 겹쳐서), `components/page/LegalPage.tsx`·`app/terms`·`app/privacy`(팀 본문), `app/layout.tsx`(팀의 세션 복원·저장소 정리·분석 유지).
11. **원본 화면 파일 주석은 한국어 그대로**예요(퍼블리싱 원본과 줄 단위로 비교하려고). 영어로 바꿀지 정해 주세요.

## 7. 로컬 실행 및 테스트 배포 방법

### 로컬(mock, 서버 없이)

```bash
git switch design/frontend-takeover
npm ci
cp .env.example .env.local   # NEXT_PUBLIC_IS_MOCK=true 그대로
npm run dev                  # http://localhost:3000
```

mock 계정은 아무 이메일로 가입하면 돼요. 인증코드는 화면의 '데모 안내'에 보여요.

### 로컬(실제 서버)

```bash
NEXT_PUBLIC_IS_MOCK=false NEXT_PUBLIC_API_BASE=https://<BE 주소> npm run build
npx next start -p 3001       # http://localhost:3001
```

소셜 로그인까지 보려면 `.env.local`에 `NEXT_PUBLIC_GOOGLE_CLIENT_ID`·`KAKAO`·`NAVER` 키와, 각 개발자 콘솔에 `http://localhost:3001/auth/callback/<provider>`를 등록해야 해요.

### 검사

```bash
npm run lint && npx tsc --noEmit && npm run build
npm run dev   # 다른 창에서
npm run seo:check
```

### 테스트 배포

- 자동 배포(`.github/workflows/deploy.yml`)는 **main에 push될 때만** 돌아요. 이 브랜치를 push해도 라이브(EC2)에는 올라가지 않아요.
- Vercel이 저장소에 연결되어 있으면 브랜치를 push할 때 **미리보기 주소**가 만들어질 수 있어요(라이브 주소와 따로). 미리보기는 `lib/seo.ts`가 색인을 막아요.
  미리보기의 환경 변수(Preview)가 mock인지 실제 서버인지 먼저 확인해 주세요.
- 별도 테스트 서버(EC2 스테이징)를 쓸 때는 [DEPLOY_AWS.md](DEPLOY_AWS.md) 끝의 '색인 차단' 주의를 봐 주세요.
- **라이브 반영 순서**: 테스트 사이트에서 5절 확인 → 디자이너 최종 디자인 QA → 코드 리뷰 → develop → main.
