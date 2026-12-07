# 사용 데이터(이벤트) 수집

MAC Studio에서 사람들이 **어디까지 가고, 어디서 멈추고, 무엇을 쓰는지**를 숫자로 보기 위한 설정이에요.
GA4(숫자·퍼널)와 Microsoft Clarity(히트맵·화면 녹화)를 쓰고, 둘 다 **환경변수를 넣기 전에는 꺼져 있어요.**

- 보내는 곳: `lib/track.ts`의 `track(이름, 값)` 하나. 개발 중(`npm run dev`)에는 브라우저 콘솔에 `[track]`으로만 찍혀요.
- 켜는 곳: `components/analytics.tsx` (`NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_CLARITY_ID`)

## 1. 지켜야 할 것 (개인정보)

사이트는 "업로드한 파일은 서버로 전송하지 않고 브라우저에서 처리해요"라고 약속해요. 그래서 이벤트에는
**파일 이름 · 열 이름 · 셀 값 · 차트 제목 · 이메일을 절대 넣지 않아요.** 종류 · 개수 · 형식 · 걸린 시간만 보내요.

- 행 수는 정확한 값 대신 구간(`rowBucket`: 1-10, 11-50 …)으로 보내요.
- Clarity 녹화에 사용자 데이터가 찍히지 않게 `data-clarity-mask="True"`를 붙였어요:
  시작하기의 파일 카드 · 데이터 확인 카드, 편집 툴의 가운데 영역(차트 · 요약 · 표 · 데이터셋 탭), 위 막대·왼쪽의 파일 이름,
  설정의 데이터 · 제목 · 출처 묶음. **사용자 데이터를 보여 주는 화면을 새로 만들면 같은 속성을 붙여 주세요.**
- 켜기 전에 개인정보처리방침(`app/privacy/page.tsx`)에 GA4 · Clarity를 적어야 해요(문구는 사람이 정해요, EH_TODO 4번).

## 2. 이벤트 목록

| 이벤트 | 언제 | 값 | 위치 |
| --- | --- | --- | --- |
| `upload_file` | 파일을 다 읽었을 때 | `file_type`(csv·xlsx), `method`(drop·picker), `rows`(구간), `cols`, `member` | `components/page/StartFlow.tsx` |
| `upload_fail` | 형식 · 용량 · 빈 파일 · 읽기 실패 | `reason`(type·size·empty·read), `file_type`, `method`, (size일 때 `size_mb`, `member`) | 같은 곳 |
| `data_check_view` | 1단계 '다음'으로 데이터 확인에 들어갈 때 | `errors`, `warnings`, `fixable`, `issue_ids`(점검 규칙 이름: headers, empty-cols …) | 같은 곳 |
| `data_fix_apply` | 고치기 버튼 / 추천 고치기 모두 적용 | `fix_id`(규칙 이름 또는 all), `mode`(single·all), (all일 때 `count`) | 같은 곳 |
| `data_fix_undo` | 되돌리기 | 없음 | 같은 곳 |
| `chart_select` | 3단계에서 고른 차트로 툴에 들어갈 때 | `chart_type`, `seconds_since_upload`(첫 차트까지 걸린 시간) | 같은 곳 |
| `tutorial_open` | 1단계 '튜토리얼 보기' | 없음 | 같은 곳 |
| `tutorial_close` | 튜토리얼 창을 닫을 때 | `furthest_step`, `steps`, `completed` | `components/page/StartTutorial.tsx` |
| `editor_open` | 편집 툴이 열릴 때 | `chart_type`, `from`(start·mypage) | `components/page/EditorTool.tsx` |
| `chart_switch` | 툴 왼쪽에서 차트 종류를 바꿀 때 | `from`, `to` | 같은 곳 |
| `option_change` | 설정 묶음을 처음 만질 때(묶음마다 한 번) | `section`(data·title·color·shape·axis·legend·font·margin·source), `chart_type` | 같은 곳 |
| `export_open` | 위 막대 '다운로드'를 열 때 | `chart_type` | 같은 곳 |
| `export_chart` | 다운로드 버튼을 누를 때 | `format`(JPG·PNG·TIFF·CSV …), `dpi`, `chart_type`, `member`, `edited`, `sections_edited`, `seconds_in_editor`, `seconds_since_upload` | 같은 곳 |
| `save_click` | 위 막대 '저장' | `member`, `chart_type` | 같은 곳 |
| `save_chart` | 로그인 상태에서 저장한 결과 | `ok`, `reason`(실패 이유), `chart_type` | 같은 곳 |
| `save_redirect` | 비회원이 저장하려고 로그인 · 가입으로 갈 때 | `to`(login·signup), `chart_type` | 같은 곳 |
| `login` | 이메일 · 소셜 로그인 성공 | `method`(email·google·kakao·naver) | `components/page/AuthForm.tsx` |
| `sign_up` | 이메일 가입 완료 | `method`(email) | 같은 곳 |

- 페이지 방문(`page_view`)은 GA4가 알아서 세요(주소가 바뀌면 자동).
- 소셜 로그인은 처음 가입인지 알 수 없어서 `login`으로만 세요. 팝업이 막혀 페이지째 다녀오는 경우(`components/social-callback.tsx`)는 세지 않아요.
- 이벤트는 같은 탭 안에서만 이어져요. 새로고침하면 `seconds_since_upload`는 빠져요(값을 저장소에 남기지 않아요).

## 3. 이 이벤트로 볼 수 있는 숫자

| 궁금한 것 | 보는 법 |
| --- | --- |
| 4단계에서 어디서 빠지나 | GA4 탐색 > 유입경로: `upload_file` → `data_check_view` → `chart_select` → `export_chart` |
| 첫 차트까지 몇 초 | `chart_select`의 `seconds_since_upload` 중앙값 |
| 자동 고치기가 쓸모 있나 | `data_check_view`에서 `fixable` > 0인 수 대비 `data_fix_apply` 수, 자주 나오는 `issue_ids` |
| 가입 없이 끝까지 쓰나 | `export_chart`의 `member` 비율 |
| 편집을 하고 받나 | `export_chart`의 `edited` 비율, `option_change`의 `section` 순위 |
| 28종 중 실제로 쓰는 차트 | `chart_select` · `export_chart`의 `chart_type` 순위 |
| 저장 → 가입 전환 | `save_redirect`(signup) 다음 `sign_up` |
| 어디서 막히나 | `upload_fail`의 `reason`, Clarity에서 `upload_fail` 이벤트가 있는 녹화 |
| 인스타에서 온 사람 | 링크에 UTM(4번)을 붙이고 GA4 획득 보고서에서 `instagram` |

## 4. 켜는 순서 (사람이 할 일)

1. **개인정보처리방침**에 GA4 · Clarity 사용을 적어요(수집 항목 · 목적 · 거부 방법). 법적 검토가 필요해요.
2. **GA4**: 속성 만들기 → 웹 스트림 → 측정 ID(`G-…`)를 배포 환경변수 `NEXT_PUBLIC_GA_ID`에 넣고 다시 배포.
   - 관리 > 데이터 보존 > **이벤트 데이터 보존 14개월**로 바꾸기(기본 2개월이면 탐색 보고서 데이터가 금방 사라져요).
   - 관리 > 맞춤 정의 > **맞춤 측정기준**(이벤트 범위)으로 등록해야 보고서에 보여요:
     `chart_type`, `format`, `reason`, `fix_id`, `section`, `method`, `from`, `file_type`, `rows`, `member`, `edited`, `issue_ids`
   - **맞춤 측정항목**: `seconds_since_upload`, `seconds_in_editor`, `sections_edited` (단위: 표준)
   - 확인: 사이트에서 직접 올리기 → 다운로드까지 해 보고 GA4 실시간 · DebugView에서 이벤트가 보이는지.
3. **Clarity**: clarity.microsoft.com에서 프로젝트를 만들고 ID를 `NEXT_PUBLIC_CLARITY_ID`에 넣어요.
   설정 > 마스킹은 Balanced 이상으로 두세요(코드에서 데이터 화면은 이미 가렸어요). 처음 녹화 몇 개를 열어 표 · 차트가 가려졌는지 꼭 확인해요.
4. **UTM**: 인스타 프로필 · 게시물 링크에 붙여요. 예: `https://<사이트 주소>/?utm_source=instagram&utm_medium=social&utm_campaign=<캠페인 이름>`
   (주소와 캠페인 이름은 정해서 EH_TODO에 적어 두세요.)

## 5. 이벤트를 더할 때

- `track("동사_대상", { … })` 한 줄. 이름은 소문자와 밑줄(GA4 규칙: 40자 이내), 값은 100자 이내.
- 1번 규칙(사용자 데이터 금지)을 먼저 확인하고, 이 문서의 2번 표에 한 줄 추가해요.
- GA4에서 새 값을 보려면 4-2의 맞춤 측정기준에도 등록해요.
