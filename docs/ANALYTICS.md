# 사용 데이터(이벤트) 수집

MAC Studio에서 사람들이 **어디까지 가고, 어디서 막히고, 무엇을 쓰는지**를 숫자로 보기 위한 설정이에요.
GA4(숫자 · 퍼널)와 Microsoft Clarity(히트맵 · 화면 녹화)를 쓰고, 둘 다 **환경변수를 넣기 전에는 꺼져 있어요.**

- 보내는 곳: `lib/track.ts`의 `track(이름, 값)` 하나. 개발 중(`npm run dev`)에는 브라우저 콘솔에 `[track]`으로만 찍혀요.
- 켜는 곳: `components/analytics.tsx` → `components/analytics-client.tsx` (`NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_CLARITY_ID`)
- **처음 켜는 사람용 단계별 안내(계정 만들기 → 환경변수 → 대시보드 → 데이터 확인): [ANALYTICS_GUIDE.md](ANALYTICS_GUIDE.md)**
- 개인정보처리방침 문구 초안: [PRIVACY_ANALYTICS_DRAFT.md](PRIVACY_ANALYTICS_DRAFT.md) · workflow 권한이 필요한 변경: [HANDOFF_DEPLOY_CLARITY.md](HANDOFF_DEPLOY_CLARITY.md)

## 1. 지켜야 할 것 (개인정보)

사이트는 "업로드한 파일은 서버로 전송하지 않고 브라우저에서 처리해요"라고 약속해요. 그래서 이벤트에는
**파일 이름 · 열 이름 · 셀 값 · 차트 제목 · 이메일 · 사람이 입력한 글자를 절대 넣지 않아요.** 종류 · 개수 · 형식 · 걸린 시간 · 정해 둔 옵션 이름만 보내요.

- 행 수는 구간(`rowBucket`: 1-10, 11-50 …), 시간은 초와 함께 구간(`timeBucket`: 0-30s, 31-60s, 1-3m, 3-10m, 10m+)으로 보내요.
- 설정 변경(`option_set`)은 **목록 · 스위치 · 슬라이더처럼 정해 둔 값만** 그대로 보내요. 제목 · 부제목 · 출처 · 직접 고른 색 · 구간 너비 · 개수 입력 ·
  여백 · 고른 열 · 표 수정은 값 없이 `custom`(비우면 `empty`)만 보내요(`lib/track.ts`의 `FREE_OPTIONS`).
- 오류는 종류만 보내요: 서버 오류 코드(`INVALID_PASSWORD` 같은 영문 코드만 통과, 그 밖은 `error`), 화면 오류 이름(`TypeError`). **오류 메시지 원문은 보내지 않아요**(사용자 데이터가 섞일 수 있어서).
- **소셜 로그인 콜백(`/auth/*`)에서는 GA4 · Clarity를 아예 켜지 않아요.** 주소에 일회용 `code` · `state`가 붙어 와서, 켜면 GA4 `page_location`과 Clarity 페이지 주소에 그대로 들어가요.
  팝업은 그 자리에서 닫히고, 페이지째 다녀온 경우에는 다음 화면(`/mypage` 등)으로 넘어간 뒤 켜져요.
- Clarity 녹화에 사용자 데이터가 찍히지 않게 `data-clarity-mask="True"`를 붙였어요(이 속성은 Clarity 프로젝트 설정보다 우선해요):
  시작하기의 파일 카드 · 데이터 확인 카드, 편집 툴의 가운데 영역(차트 · 요약 · 표 · 데이터셋 탭), 위 막대 · 왼쪽의 파일 이름,
  설정의 데이터 · 제목 · 출처 묶음, **마이페이지의 데이터셋 목록 · 차트 카드(12/07 추가)**. 입력칸은 Clarity가 어느 모드에서든 가려요.
  **사용자 데이터를 보여 주는 화면을 새로 만들면 같은 속성을 붙여 주세요.**
  - `body`에 따로 그리는 목록(드롭다운)처럼 가린 영역 밖에 나오는 것은 그 요소에 직접 붙여요.
  - **`aria-label`에는 사용자 데이터를 넣지 않아요.** 가린 영역 안이어도 Clarity가 그대로 보내요. 마스킹한 글자를 `aria-labelledby`로 가리켜요.
- 켜기 전에 개인정보처리방침에 GA4 · Clarity를 적어야 해요(문구 확정과 법적 검토는 사람이 해요).

## 2. 이벤트 목록 (30개, 2026-12-07)

`★` = 12/07 두 번째 작업에서 더한 것. 이벤트마다 같은 값으로 1초 안에 또 오면 한 번만 보내요(3번).

### 시작하기 (`components/page/StartFlow.tsx`, 튜토리얼만 `StartTutorial.tsx`)

| 이벤트 | 언제 | 값 |
| --- | --- | --- |
| `upload_start` ★ | 파일을 놓거나 고른 순간(시도) | `file_type`(csv · xlsx · xls · tsv · txt · other · none), `method`(drop · picker) |
| `upload_file` | 파일을 다 읽었을 때(성공) | `file_type`(csv · xlsx), `method`, `rows`(구간), `cols`, `member` |
| `upload_fail` | 형식 · 용량 · 빈 파일 · 읽기 실패 | `reason`(type · size · empty · read), `file_type`, `method`, (size일 때 `size_mb`, `member`) |
| `tutorial_open` | 1단계 '튜토리얼 보기' | 없음 |
| `tutorial_close` | 튜토리얼 창을 닫을 때 | `furthest_step`, `steps`, `completed` |
| `data_check_view` | 1단계 '다음'으로 데이터 확인에 들어갈 때 | `errors`, `warnings`, `fixable`, `issue_ids`(점검 규칙 이름을 쉼표로 이은 값. 규칙 15개가 한꺼번에 걸리면 130자라 GA4 값 한도 100자에서 뒤가 잘려요 → 개수는 `errors` · `warnings`로 봐요) |
| `data_fix_apply` | 고치기 / 추천 고치기 모두 적용 | `fix_id`(규칙 이름 또는 all), `mode`(single · all), (all일 때 `count`) |
| `data_fix_undo` | 되돌리기 | 없음 |
| `chart_pick_view` ★① | 차트 고르기 화면에 들어올 때 | `from`(review = 데이터 확인에서 · editor = 툴의 '차트 다시 고르기'), `available`(이 데이터로 고를 수 있는 차트 수), `total`(28) |
| `chart_select` | 고른 차트로 툴에 들어갈 때 | `chart_type`, `seconds_since_upload`, `time_bucket` ★② |

### 편집 툴 (`components/page/EditorTool.tsx`)

| 이벤트 | 언제 | 값 |
| --- | --- | --- |
| `editor_open` | 편집 툴이 열릴 때 | `chart_type`, `from`(start · mypage), `restored` ★(새로고침 · 뒤로 가기로 작업을 되살려 연 것) |
| `editor_leave` ★ | 편집 툴을 떠날 때 한 번: 다른 화면, '차트 다시 고르기', 탭 닫기 · 새로고침 | `chart_type`, `edited`, `exported`, `options_changed`, `seconds_in_editor` |
| `chart_switch` | 툴 왼쪽에서 차트 종류를 바꿀 때 | `from`, `to` |
| `option_change` | 설정 묶음 안을 처음 만질 때(묶음마다 한 번) | `section`(data · title · color · shape · axis · legend · font · margin · source), `chart_type` |
| `option_set` ★③ | 설정 하나를 바꾸고 1.2초 멈췄을 때(슬라이더 · 입력은 마지막 값 한 번) | `option`(옵션 이름), `option_value`(1번 규칙), `chart_type` |
| `chart_empty` ★④ | 그릴 값이 없어 안내 문구만 보이게 될 때 | `chart_type`, `reason`(no_rows = 행을 다 뺌 · no_dates = 날짜 열 없음 · no_value_col = 값 열 없음) |
| `export_open` | 위 막대 '다운로드'를 열 때 | `chart_type` |
| `export_start` ★ | 다운로드 버튼을 누를 때(시도) | `format`, `dpi`, `chart_type` |
| `export_chart` | 파일을 만들어 브라우저에 저장을 넘겼을 때(완료) | `format`(JPG · PNG · TIFF · CSV …), `dpi`, `chart_type`, `member`, `edited`, `sections_edited`, `options_changed` ★, `seconds_in_editor`, `seconds_since_upload`, `time_bucket` ★ |
| `export_fail` ★④ | 그림 파일을 만들다 실패했을 때 | `format`, `error_type`(no_chart · svg · canvas · blob · other) |
| `save_click` | 위 막대 '저장' | `member`, `chart_type` |
| `save_chart` | 로그인 상태에서 저장한 결과 | `ok`, `reason`(실패 이유), `chart_type` |
| `save_redirect` | 비회원이 저장하려고 로그인 · 가입으로 갈 때 | `to`(login · signup), `chart_type` |

`option` 값: 정렬 `sort` · 개수 `count` · 합치기 `merge` · 행 선택 방식 `rowMode` · 항목 열 `labelCol` · 오차 열 `errorCol` · 표 수정 `table` ·
제목 `title` · 제목 보이기 `showTitle` · 크기 `titleSize` · 굵게 `titleBold` · 정렬 `titleAlign` · 부제목 `subtitle` `subSize` `subBold` `subAlign` ·
색 `color` · 직접 고른 색 `custom` · 팔레트 `palette` · 명암 `tone` · 배경 `bg` · 막대 두께 `barWidth` · 모서리 `corner` · 강조 `highlight` · 곡선 `curve` · 점 `points` ·
값 표시 `values` · 격자 `grid` · 눈금 `ticks` · 축 제목 `axisTitle` · 축 글자 `axisSize` `axisBold` · x축 글자 방향 `xDir` · 범례 `legend` `legendPos` `legendSize` ·
글꼴 `font` · 여백 `margin` · 출처 `source` · 나머지 줄 묶기 `groupRest` · 점 이름 `pointLabels` · 구간 너비 `binWidth` · 부드러움 `smoothing` · 레이스 막대 수 `raceBars`

### 로그인 · 가입 (`components/page/AuthForm.tsx`)

| 이벤트 | 언제 | 값 |
| --- | --- | --- |
| `signup_start` ★⑥ | 회원가입 화면을 열 때(가입 진입) | `from`(앞 화면: home · start · editor · mypage · login · signup · charts · guide · other · direct), `trigger`(save = 저장하려다 옴 · other) |
| `signup_code_sent` ★ | 이메일 인증코드를 보냈을 때 | `resend`(다시 보내기) |
| `signup_fail` ★④ | 가입 단계 실패 | `method`, `step`(code_send · code_check · account · social), `code`(code_send: SEND_FAILED · RATE_LIMIT / code_check: wrong · expired · locked · none(코드를 받기 전에 확인) / account: 서버 오류 코드 / social: POPUP_CLOSED · 서버 오류 코드) |
| `sign_up` | 이메일 가입 완료, 소셜 첫 가입 | `method`(email · google · kakao · naver) |
| `login` | 로그인 성공(이미 있던 계정) | `method` |
| `login_fail` ★④ | 로그인 실패 · 소셜 창 닫음 | `method`, `code`, (소셜이면 `step`=social) |

### 모든 화면 (`components/analytics-client.tsx`)

| 이벤트 | 언제 | 값 |
| --- | --- | --- |
| `app_error` ★④ | 화면에서 처리되지 않은 오류(페이지당 최대 5번) | `error_type`(error:TypeError, rejection:Error …) |
| `page_view` 등 | GA4가 알아서 세요(주소가 바뀌면 자동, `first_visit` · `session_start`도 자동) | — |

### Clarity 태그 ★⑦ (`clarity("set", 이름, 값)`, 녹화 · 히트맵 · 대시보드 필터)

`chart_type`(마지막으로 쓴 차트), `member`(member · guest), `exported`=yes, `edited`=yes, `upload_fail`=사유, `export_fail`=종류, `chart_empty`=yes, `signed_up`=yes.
이벤트 이름도 Clarity 사용자 지정 이벤트로 같이 가요(`clarity("event", 이름)`).

## 3. 중복 · 누락 규칙 (12/07 점검)

| 상황 | 이벤트 | 처리 |
| --- | --- | --- |
| 버튼 두 번 누르기(더블클릭) | 모든 버튼 이벤트 | `track()`이 **같은 이름 + 같은 값이 1초 안에 또 오면 버려요.** 확인: '다음' · '차트 만들기' · '다운로드' 더블클릭 → 각각 1번 |
| React 리렌더 | 화면 상태로 보내는 것(`chart_empty`) | 상태가 **바뀔 때만** 보내요(렌더마다 X). 확인: 행을 모두 빼고 다시 넣는 동안 1번 |
| 개발 모드(Strict Mode)의 effect 두 번 실행 | `editor_open` · `editor_leave` · `signup_start` | 1초 규칙 + 아래 '빠른 다시 열기' 규칙으로 1번. 운영 빌드는 원래 한 번만 실행돼요 |
| 슬라이더 끌기 · 글자 입력 | `option_set` | 옵션마다 **1.2초 멈춘 뒤 마지막 값 한 번.** 확인: 슬라이더 5칸 → 1번(85), 스위치 껐다 켬 → 1번(on) |
| 편집 툴이 곧바로 다시 그려짐(뒤로 가기 후 작업 복원 등) | `editor_open` · `editor_leave` | 손대지 않은 채 1.5초 안에 닫혔다 다시 열리면 **같은 방문**으로 봐요(닫힘 · 두 번째 열림 안 보냄) |
| 페이지 이동 | `editor_leave` | 화면이 사라질 때 한 번. 다른 앱으로 넘어가는 것만으로는 안 보내요 |
| 새로고침 | `editor_leave`(pagehide) → `editor_open`(`restored: true`) | 새 방문으로 세요. **'새로 연 편집 툴'만 세려면 `editor_open`을 `restored = false`로 걸러요**(`editor_leave`에는 이 값이 없어요) |
| 새로고침 | `signup_start` | 가입 화면을 다시 연 것이라 한 번 더 세요(가입 **진입한 사람** 기준으로 보면 영향 없음) |
| 화면 오류가 계속 날 때 | `app_error` | 페이지당 5번까지만 |
| 주소 이동 | `page_view` | GA4 향상된 측정이 세요. 코드에서 따로 보내지 않아서 두 번 세지지 않아요 |

**남는 한계**
- `editor_leave`의 탭 닫기 · 새로고침은 브라우저가 페이지를 닫는 순간 보내요. 휴대폰에서 앱이 강제 종료되면 빠질 수 있어요 → 7번의 '세그먼트로 보완'을 같이 봐요.
- 그림 파일 만들기에 실패하면 원래처럼 오류를 그대로 올려서, `export_fail`과 함께 `app_error`(rejection:Error)도 한 번 찍혀요. 실패율은 `export_fail`로 봐요.
- 1초 안에 같은 설정으로 다운로드를 두 번 누르면 파일은 두 번 받아져도 한 번으로 세요(의도).
- 새로고침하면 `seconds_since_upload` · `time_bucket`은 비어요(값을 저장소에 남기지 않아요).
- 팝업이 막혀 소셜 로그인을 페이지째 다녀온 경우의 `login` · `sign_up`은 세지 않아요(콜백 화면에서 분석 도구를 켜지 않아서).
- 확인 방법: 개발 서버와, 가짜 ID로 만든 운영 빌드(외부 전송은 차단)에서 업로드 실패 → 업로드 → 데이터 확인 → 차트 고르기 → 편집(스위치 · 슬라이더 · 색 · 부제목 입력 · 행 전체 해제) → 다운로드 더블클릭 → 저장 → 회원가입 이동 → 뒤로 → 새로고침 → 소셜 콜백 주소까지 실행해 `dataLayer`를 읽었어요. 30개 중 그 흐름에 나오는 이벤트가 모두 기대한 횟수로 찍혔고, 입력한 글자(`비밀값 123`) · 파일 이름은 값에 없었어요. 로컬 mock 로그인으로 `signup_start` → `signup_code_sent` → `signup_fail(code_check, wrong)`도 확인했어요(`login_fail`은 mock이 모든 로그인을 통과시켜 실행으로는 확인하지 못했어요).

## 4. 켜는 법

[ANALYTICS_GUIDE.md](ANALYTICS_GUIDE.md)에 처음부터 끝까지 적었어요. 요약:

1. 개인정보처리방침 수정 · 공지 → **7일 뒤 시행**(지금 방침 8-② 약속)
2. GA4 속성 · Clarity 프로젝트 만들기, 데이터가 쌓이기 전 설정(보관 14개월, 맞춤 정의 41개, 키 이벤트, 내부 트래픽, 데이터 수정(redact), Clarity 마스킹)
3. GitHub `production` 환경 Variables에 `NEXT_PUBLIC_GA_ID` · `NEXT_PUBLIC_CLARITY_ID` → 다시 배포.
   **`deploy.yml`에 Clarity 한 줄이 아직 없어요 → [HANDOFF_DEPLOY_CLARITY.md](HANDOFF_DEPLOY_CLARITY.md)** (workflow 권한이 있는 팀원이 적용)
4. DebugView · Clarity 녹화로 확인 → 탐색 보고서 · 대시보드 만들기

## 5. 이벤트를 더할 때

- `track("동사_대상", { … })` 한 줄. 이름은 소문자와 밑줄(GA4: 이벤트 이름 · 매개변수 이름 40자, 값 100자, 이벤트당 매개변수 25개까지).
- 1번 규칙(사용자 데이터 금지)을 먼저 확인하고, 이 문서 2번 표와 [PRIVACY_ANALYTICS_DRAFT.md](PRIVACY_ANALYTICS_DRAFT.md)의 수집 항목에 한 줄 추가해요.
- GA4에서 새 값을 보려면 맞춤 측정기준 · 측정항목에 등록해요(가이드 2-5). 표준 속성 한도: 이벤트 범위 측정기준 50개 · 측정항목 50개(지금 27 · 14개).
- 화면 상태로 보내는 이벤트는 `useEffect`의 의존값을 '상태'로 두고(렌더마다 X), 버튼 이벤트는 핸들러 안에서 보내요.

## 6. 출시 뒤 지표

### 6-1. 우선순위

**핵심 지표(North Star): 주간 차트 다운로드 완료 사용자 수** — 그 주에 `export_chart`를 한 번 이상 한 사람 수. 방문자나 다운로드 횟수가 아니라 '차트를 끝까지 만든 사람'이 늘어나는지를 봐요.

| 우선순위 | 지표 | 확인 목적 | 계산(7번 표 번호) |
| --- | --- | --- | --- |
| 핵심 | 주간 차트 다운로드 완료 사용자 수 | 실제로 가치를 준 사람 | 주 단위 `export_chart` 사용자 |
| P0 | 첫 방문자 다운로드 완료율 | 첫 사용 경험 | ④ |
| P0 | 단계별 전환율 · 이탈률 | UX 병목 | 유입경로, ②⑥ |
| P0 | 첫 다운로드까지 걸리는 시간 | 쓰기 쉬운가 | `export_chart`의 `time_bucket` · `seconds_since_upload` |
| P0 | 업로드 · 다운로드 실패율 | 안정성 | ①③ |
| P1 | D7 · D30 재방문율 | 계속 쓸 가치 | ⑤ |
| P1 | 차트 유형별 사용률 | 기능 개발 우선순위 | `chart_select` · `export_chart`의 `chart_type` |
| P1 | 편집 기능별 사용률 | 기능 개선 우선순위 | `option_set`의 `option` · `option_value`, `option_change`의 `section` |
| P2 | 회원가입 전환율 | 회원 기능의 매력 | ⑧ |

### 6-2. 정확히 나눠 보는 8가지 (요청 3번)

| # | 지표 | 분자 ÷ 분모 | 어디서 | 주의 |
| --- | --- | --- | --- | --- |
| ① | 업로드 시도 대비 성공률 | `upload_file` 수 ÷ `upload_start` 수 | 자유 형식(이벤트 이름 × 이벤트 수) | 나머지 = 실패(`upload_fail`의 `reason`) + 중간에 다른 파일로 바꾸거나 떠난 것 |
| ② | 차트 선택 대비 다운로드 완료율 | `export_chart` 사용자 ÷ `chart_select` 사용자(같은 기간) | 유입경로 탐색 `chart_select` → `export_chart`(폐쇄형, 세션 안) | 차트별로 보려면 '분석 기준' = `chart_type`. 툴에서 차트를 바꾸면 받은 차트 종류가 달라져요(`chart_switch`) |
| ③ | 다운로드 시도 대비 성공률 | `export_chart` 수 ÷ `export_start` 수 | 자유 형식, 실패는 `export_fail`의 `error_type` | '성공' = 파일을 만들어 브라우저에 저장을 넘긴 것. 브라우저 설정으로 저장이 막힌 경우는 알 수 없어요 |
| ④ | 첫 방문자의 차트 다운로드 완료율 | 첫 방문 뒤 1일 안에 `export_chart`한 사람 ÷ `first_visit` 사람 | 유입경로 `first_visit` → `export_chart`, 단계 2에 '이내 1일' | `first_visit`은 GA4 자동 이벤트(쿠키 기준). 쿠키를 지운 재방문자도 첫 방문으로 세요 |
| ⑤ | 다운로드 완료 사용자의 D1 · D7 · D30 재방문율 | 코호트(처음 `export_chart`한 날) 중 n일째에 다시 온 사람 | 코호트 탐색: 포함 조건 = 기타 > `export_chart`, 재방문 조건 = 모든 이벤트(또는 `export_chart`), 세부 단위 = 일별, 계산 = 표준 | D1 = 1일째, D7 = 7일째, D30 = 30일째 열. 'n일 안에 한 번이라도'는 계산 = 누적. **Safari는 스크립트가 만든 쿠키를 7일 뒤 지워서(WebKit ITP) D30이 낮게 나와요** → 기기 · 브라우저로 나눠 봐요 |
| ⑥ | 모바일과 PC의 단계별 전환율 차이 | 같은 유입경로를 기기별로 | 유입경로 '분석 기준' = 기기 카테고리 | 휴대폰은 편집 툴 배치가 달라요. 차이가 큰 단계의 Mobile 녹화를 Clarity에서 봐요 |
| ⑦ | 차트 편집 없이 이탈한 사용자 비율 | `editor_leave`(`edited = false`, `exported = false`) ÷ `editor_leave` 전체 | 자유 형식, 필터 이벤트 이름 = `editor_leave`. **`restored` 필터는 걸지 않아요**(이 값은 `editor_open`에만 있어서, 걸면 0이 나와요) | 새로고침 직전의 닫힘도 한 번으로 세서 조금 높게 나올 수 있어요. 탭 강제 종료는 빠질 수 있어요 → 보완: 세그먼트 '`editor_open`(`restored = false`) 했고 `option_change` · `option_set` · `export_chart` 없음'(사용자 기준) |
| ⑧ | 회원가입 진입 대비 가입 완료율 | `sign_up` 사용자 ÷ `signup_start` 사용자 | 유입경로 `signup_start` → `signup_code_sent` → `sign_up`, 분석 기준 `trigger` · `from` | 로그인 화면의 소셜 버튼으로 바로 가입한 사람은 `signup_start` 없이 `sign_up`만 있어요(따로 세요). 같은 사람이 다른 기기에서 가입하면 이어지지 않아요 |

- 사람 수(사용자)로 볼지, 횟수(이벤트 수)로 볼지를 먼저 정해요. 전환율은 **사용자**, 실패율은 **이벤트 수**가 기본이에요.
- GA4는 쿠키(기기 · 브라우저) 기준이에요. 로그인한 회원도 기기마다 다른 사람으로 세요(⑤ `user_id`는 보류, 8번).

## 7. 개인정보 점검 결과 (요청 5번, 12/07)

| 어디서 | 위험 | 결과 · 조치 |
| --- | --- | --- |
| 소셜 로그인 콜백 주소 `/auth/callback/*?code=…&state=…` | GA4 `page_location` · Clarity 페이지 주소에 일회용 코드가 들어감 | **고침.** `/auth/*`에서는 두 도구를 켜지 않아요. 운영 빌드 확인: 그 화면에 GA · Clarity 스크립트 없음, 외부 요청 0건 |
| 다른 주소의 쿼리 | 이메일 · 토큰이 주소에 실리는지 | 없음. `/login?next=/경로`(사이트 안 경로)와 UTM뿐이에요. 비밀번호 찾기 · 이메일 인증은 코드를 화면에 입력해요 |
| 페이지 제목(`page_title`) | 차트 제목 등이 탭 제목에 들어가는지 | 없음. 제목은 `lib/seo.ts`의 고정 문구예요 |
| 이벤트 값 | 파일 이름 · 열 이름 · 입력 글자 | 없음(1번 규칙). 실행 확인: 부제목에 입력한 글자, 파일 이름, 이메일 모두 값에 없음 |
| 오류 이벤트 | 오류 메시지에 데이터가 섞임 | 오류 **이름**만 보내요 |
| GA4 향상된 측정 — 양식 상호작용 | `form_start` · `form_submit`(`form_id` · `form_name` · `form_destination` · 버튼 글자) | 입력값은 매개변수에 없어요. 로그인 · 가입 칸 클릭마다 섞여 숫자만 흐려져서 **끄기 권장** |
| GA4 향상된 측정 — 사이트 검색 | 주소의 `q` · `s` · `search` · `query` · `keyword` 값을 `search_term`으로 수집 | 지금 그런 주소가 없어요. 나중에 검색을 만들 때를 대비해 **끄기 권장** |
| GA4 향상된 측정 — 파일 다운로드 · 외부 링크 | 링크 주소 수집 | 차트 다운로드는 `blob:` 주소라 해당 없을 가능성이 커요(DebugView에서 확인). 외부 링크(인스타 등)는 공개 주소라 괜찮아요 |
| GA4 데이터 수정(Redact data) | — | 새 속성은 이메일 수정이 기본으로 켜져 있어요(Google 공식). 쿼리 매개변수 `code` · `state` · `error` · `error_description` · `token`도 등록해 두 번째 안전장치로 써요(가이드 2-3) |
| GA4 IP | — | GA4는 IP를 기록 · 저장하지 않아요(Google 공식). 대략적인 위치만 계산해요 |
| GA4 Google 신호 | 광고 · 기기 간 추적 | 끈 상태로 둬요(기본값은 공식 문서에 없어서 직접 확인) |
| Clarity 화면 기록 | 표 · 차트 · 파일 이름 · 저장 목록이 녹화에 보임 | 데이터 영역에 `data-clarity-mask`. **마이페이지 데이터셋 목록 · 차트 카드는 이번에 새로 가렸어요.** 입력칸은 모든 모드에서 가려져요(공식). Balanced는 숫자 · 이메일을 가려요(공식) |
| Clarity 페이지 주소 | 쿼리까지 그대로 수집(공식) | `/auth/*` 제외로 해결. 매개변수 가리기는 Clarity 지원팀 메일로만 요청 가능(필요하면 `code`, `state`) |
| Clarity `identify` | 회원 식별 | 쓰지 않아요 |

## 8. 보류: ⑤ 회원 식별값(`user_id`) · 회원 여부 사용자 속성

- 개인정보처리방침과 팀원 협의가 필요해서 **코드에 넣지 않았어요.**
- 넣게 되면: 로그인 때 `gtag('config', ID, { user_id })`에 BE 회원 번호를 한 번 더 변환한 값(이메일 X — Google 정책: 제3자가 신원을 알 수 있는 값 금지), 사용자 속성 `member_status`(guest · member, 한도 25개 중 1개).
- 그 전까지 회원 여부는 이벤트 값 `member`, Clarity 태그 `member`로 봐요.
