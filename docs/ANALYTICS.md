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
| `login` | 이메일 · 소셜 로그인 성공(이미 있던 계정) | `method`(email·google·kakao·naver) | `components/page/AuthForm.tsx` |
| `sign_up` | 이메일 가입 완료, 소셜 첫 가입(약관 동의 뒤 계정 생성) | `method`(email·google·kakao·naver) | 같은 곳 |

- 페이지 방문(`page_view`)은 GA4가 알아서 세요(주소가 바뀌면 자동).
- 소셜은 `social-callback`이 알려 주는 `isNewUser`로 첫 가입(`sign_up`)과 로그인(`login`)을 나눠요(12/07 develop 반영). 팝업이 막혀 페이지째 다녀오는 경우(`components/social-callback.tsx`)는 세지 않아요.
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

> **먼저 개인정보처리방침.** 지금 방침 8-②에 "분석 도구를 도입하면 **시행 7일 전에** 처리방침을 고쳐 알린다"고 적혀 있어요.
> 그래서 순서는 **① 방침 수정 · 공지 → ② 7일 뒤 시행 → ③ 환경변수 넣고 배포**예요. 방침 문구 초안: [PRIVACY_ANALYTICS_DRAFT.md](PRIVACY_ANALYTICS_DRAFT.md)
> 계정은 개인 계정이 아니라 **팀 공용 계정**으로 만들어요(담당자가 바뀌어도 데이터가 남게). 메뉴 이름은 2026-12 기준이라 조금 바뀌었을 수 있어요.

### 4-1. GA4 측정 ID 받기

1. [analytics.google.com](https://analytics.google.com) → 왼쪽 아래 **관리(톱니)** → **만들기 > 계정**. 계정 이름 `MAC`.
2. **속성 만들기**: 속성 이름 `StudioMac`, 보고 시간대 **대한민국**, 통화 **대한민국 원(₩)** → 업종 · 규모 → 비즈니스 목표(예: 사용자 행동 이해).
3. **데이터 수집 > 웹**: 웹사이트 URL `https://www.studiomac.co.kr`, 스트림 이름 `StudioMac Web`, **향상된 측정 켜기** → 스트림 만들기.
   - 향상된 측정 톱니 > 페이지 조회수 > 고급 설정 > **브라우저 기록 이벤트 기반 페이지 변경**이 켜져 있어야 화면 이동(Next.js)도 `page_view`로 세져요(기본값 켜짐).
   - '양식 상호작용'은 꺼도 돼요. 로그인 · 가입 칸을 누를 때마다 이벤트가 섞이고, 가입 흐름은 우리 이벤트로 세요.
4. 설치 안내 창은 **코드를 붙이지 말고 닫아요**(사이트가 이미 gtag를 불러와요). 스트림 상세 오른쪽 위 **측정 ID `G-XXXXXXXXXX`**를 복사해요.
5. 데이터가 쌓이기 전에 해 둘 설정(대부분 **등록한 뒤부터만** 집계돼요):
   - 관리 > 데이터 수집 및 수정 > **데이터 보관** > 이벤트 데이터 보관 **14개월**(기본 2개월이면 탐색 보고서의 지난 데이터가 사라져요).
   - 관리 > 데이터 수집 및 수정 > 데이터 수집 > **Google 신호 데이터 수집은 끈 상태 유지**(광고 기능, 방침에 '광고에 안 쓴다'고 적어요).
   - 관리 > 데이터 표시 > **맞춤 정의 > 맞춤 측정기준 만들기**(범위: 이벤트, 측정기준 이름 = 매개변수 이름 그대로) — 17개:
     `chart_type` `file_type` `method` `rows` `member` `reason` `fix_id` `mode` `section` `format` `dpi` `from` `to` `edited` `ok` `completed` `issue_ids`
   - 같은 곳 > **맞춤 측정항목**(범위: 이벤트) — 11개: `seconds_since_upload` · `seconds_in_editor`(측정 단위: 초),
     `cols` `errors` `warnings` `fixable` `count` `size_mb` `sections_edited` `furthest_step` `steps`(표준)
   - 관리 > 데이터 표시 > **키 이벤트 > 새 키 이벤트**: `export_chart`, `sign_up`(받은 사람 · 가입한 사람이 핵심 성과).
   - 관리 > 데이터 스트림 > 웹 스트림 > 태그 설정 구성 > (모두 표시) > **내부 트래픽 정의**: 팀이 쓰는 IP, `traffic_type` 값 `internal`
     → 관리 > 데이터 수집 및 수정 > **데이터 필터** > '내부 트래픽'을 처음엔 **테스트**로 두고 걸러지는지 본 뒤 **활성**.
   - (선택) 관리 > 제품 링크 > **BigQuery 링크**: 중앙값 · 사람별 분포를 보려면 필요해요. 무료 샌드박스는 표가 60일 뒤 지워져서, 오래 보려면 결제 계정을 연결해요(요금은 저장 · 조회량에 따라).

### 4-2. Microsoft Clarity 프로젝트 ID 받기

1. [clarity.microsoft.com](https://clarity.microsoft.com) → **Sign in**(Microsoft · Google 계정).
2. **+ New project**: 이름 `StudioMac`, Website URL `https://www.studiomac.co.kr`, 분야 선택 → 만들기.
3. 설치 방법 화면에서 **Install manually**를 고르면 나오는 코드의 `(window, document, "clarity", "script", "abcd1234ef")` **마지막 값이 프로젝트 ID**예요.
   코드는 붙이지 말고 ID만 복사해요(나중에는 Settings > Setup에서도 보여요).
4. 데이터가 쌓이기 전에 해 둘 설정:
   - Settings > **Masking**: **Balanced**(기본) 이상. **Relaxed는 쓰지 않아요.** 표 · 차트 · 파일 이름 영역은 코드에서 `data-clarity-mask`로 이미 가렸어요.
   - Settings > **IP blocking**: 팀 IP를 넣어 우리 녹화를 빼요.
   - Settings > Setup > **Google Analytics integration**: GA4 속성을 연결하면 GA4 보고서에서 해당 녹화로 넘어갈 수 있어요(GA4 편집 권한 필요).
   - Clarity는 유럽(EEA) · 영국 · 스위스 방문자에게는 쿠키 동의 신호를 요구해요. 지금 대상(국내)과는 거리가 있지만 해외 홍보를 하면 동의 배너를 먼저 만들어요.

### 4-3. 환경변수 넣기

`NEXT_PUBLIC_*` 값은 **빌드할 때 코드에 박혀요.** 값을 넣은 뒤 **다시 배포해야** 켜져요.

1. **운영(EC2, GitHub Actions)**: 레포 > Settings > Environments > **production** > Environment variables > Add variable
   - `NEXT_PUBLIC_GA_ID` = `G-XXXXXXXXXX`
   - `NEXT_PUBLIC_CLARITY_ID` = Clarity 프로젝트 ID
   - 브라우저에 그대로 보이는 공개 값이라 Secret이 아니라 Variable이에요([DEPLOY_AWS.md](DEPLOY_AWS.md) 4번 표).
   - ⚠️ 지금 `.github/workflows/deploy.yml`의 `env`에는 GA 줄만 있어요. Clarity를 켜려면 `NEXT_PUBLIC_GA_ID` 줄 아래에
     `NEXT_PUBLIC_CLARITY_ID: ${{ vars.NEXT_PUBLIC_CLARITY_ID }}` 한 줄을 더해야 운영 빌드에 들어가요(EH_TODO 참고).
   - 적용: 다음 `main` 병합 때 자동 배포되거나, Actions > **Deploy to AWS (EC2)** > Run workflow.
2. **Vercel을 같이 쓰는 동안**: Vercel 프로젝트 > Settings > Environment Variables에 같은 두 값을 넣고 **Production만** 체크해요.
   Preview · Development에 넣으면 테스트 방문이 실제 숫자에 섞여요. 저장 뒤 Deployments에서 Redeploy. (Vercel 프로젝트 권한이 있는 사람이 해요.)
3. **로컬 `.env.local`에는 넣지 않아요.** 넣으면 개발 중 클릭도 실제 데이터로 들어가요. 개발 중에는 브라우저 콘솔의 `[track]` 줄로 확인해요.
4. **켜진 뒤 확인**
   - GA4: [Tag Assistant](https://tagassistant.google.com)에 사이트 주소를 넣고 연결 → 관리 > **DebugView**에서 올리기 → 다운로드를 직접 해 보며 이벤트와 값이 들어오는지 봐요. 보고서 > **실시간**에도 몇 분 안에 보여요. 일반 보고서는 하루 이틀 뒤.
   - Clarity: 대시보드에 첫 세션이 보이기까지 최대 2시간쯤 걸려요. **녹화 몇 개를 열어 표 · 차트 · 파일 이름이 가려졌는지 꼭 확인해요.**
5. **인스타 링크 UTM**: `https://www.studiomac.co.kr/?utm_source=instagram&utm_medium=social&utm_campaign=<캠페인 이름>` (캠페인 이름 규칙은 EH_TODO에서 정해요)

## 5. 이벤트를 더할 때

- `track("동사_대상", { … })` 한 줄. 이름은 소문자와 밑줄(GA4 규칙: 40자 이내), 값은 100자 이내.
- 1번 규칙(사용자 데이터 금지)을 먼저 확인하고, 이 문서의 2번 표에 한 줄 추가해요.
- GA4에서 새 값을 보려면 4-1의 맞춤 측정기준 · 측정항목에도 등록해요.

## 6. 출시 뒤 지표 점검 (12/07, 이벤트 18개 기준)

✅ 지금 이벤트로 볼 수 있음 · 🟡 일부만 · 숫자 옆 번호는 7번 제안

| 보고 싶은 지표 | 상태 | 어디서 · 무엇으로 | 한계 |
| --- | --- | --- | --- |
| 방문자 수 · 신규 사용자 · 재방문율 | ✅ | GA4 기본(설정 없이): 활성 사용자, 새 사용자, 재사용자, 사용자 유지 보고서 | 기기 · 브라우저(쿠키) 기준이에요. 쿠키를 지우거나 다른 기기로 오면 새 사람으로 세요. 광고 차단기를 쓰면 빠져요 |
| 업로드 → 다운로드 단계별 전환 · 이탈 | ✅ (빈칸 1) | `/start` 방문 → `upload_file` → `data_check_view` → `chart_select` → `editor_open` → `export_open` → `export_chart` | 데이터 확인 다음 **차트 고르기 화면에 들어갔는지**는 안 세요 → ① |
| 첫 차트 · 첫 다운로드까지 시간 | 🟡 | `chart_select`·`export_chart`의 `seconds_since_upload`, `export_chart`의 `seconds_in_editor`, 유입경로의 '경과 시간' | GA4 화면은 **합계 · 평균만** 보여요(탭을 켜 두고 자리를 비운 사람이 평균을 끌어올려요). 중앙값 · 분포는 BigQuery나 ②. 새로고침하면 값이 빠져요 |
| 차트 유형별 사용 빈도 | ✅ | `chart_type` × `chart_select`(처음 고른 것) · `chart_switch`(바꾼 것) · `export_chart`(받은 것) | — |
| 편집 기능별 사용 빈도 | 🟡 | `option_change`의 `section`(데이터 · 제목 · 색 · 모양 · 축 · 범례 · 글꼴 · 여백 · 출처), `export_chart`의 `edited` · `sections_edited` | 편집 한 번에 **묶음당 한 번**, '묶음 안을 눌렀다' 수준이에요. 정렬 · 막대 두께 같은 세부 옵션, 데이터셋 탭 표 수정은 몰라요 → ③ |
| 업로드 실패 · 오류율 | 🟡 | `upload_fail`의 `reason` ÷ (`upload_file` + `upload_fail`), `data_check_view`의 `errors` · `issue_ids`, `save_chart`의 `ok=false` | 다운로드 실패, '이 차트에 필요한 열이 없어요' 상태, 로그인 실패, 화면 오류(JS)는 안 세요 → ④. Clarity의 JavaScript 오류 · 분노 클릭으로 일부 보완 |
| 비회원 → 회원가입 전환율 | ✅ | `upload_file`(member=false) 사용자 중 `sign_up` 비율, `save_redirect`(signup) → `sign_up` | `member`가 이벤트 값이라 사용자 세그먼트 만들기가 번거로워요 → ⑤. PC에서 쓰고 휴대폰으로 가입하면 이어지지 않아요. 어디서 가입하러 왔는지는 저장 경로만 알아요 → ⑥ |
| 사용자별 반복 사용 · 다운로드 빈도 | 🟡 | 코호트 탐색(재방문 기준 `export_chart`), 사용자 탐색기, 세그먼트 '`export_chart` 3회 이상', `editor_open`의 `from=mypage`(저장한 차트 다시 열기) | 로그인한 회원도 **기기마다 다른 사람**으로 세요 → ⑤. 사람별 횟수 분포(1번 · 2~4번 · 5번 이상)는 BigQuery가 편해요 |

## 7. 더 모으면 좋은 데이터 (제안 — 아직 코드에 넣지 않음)

모두 화면 · 동작은 그대로 두고 `track()` 한 줄씩 더하는 수준이에요. 1번 규칙(사용자 데이터 금지)을 지켜요.

| # | 언제 | 무엇을 | 어떤 UX 결정에 쓰나 |
| --- | --- | --- | --- |
| ① | 출시 전 | `chart_picker_view`: 3단계(차트 고르기)에 들어올 때. 값: 추천 차트 수, 고를 수 있는 차트 수 | 데이터 확인에서 멈추는지, 차트 목록에서 못 고르고 나가는지 구분 → 추천 · 분류 칩 개선 |
| ② | 출시 전 | 시간 구간 값 `time_bucket`(0-30초 · 30초-1분 · 1-3분 · 3-10분 · 10분+)을 `chart_select` · `export_chart`에 | GA4 화면에서 바로 분포를 봐요. "1분 안에 첫 차트" 같은 목표를 세울 수 있어요 |
| ③ | 출시 뒤 1~2주 | `option_change`에 `option`(정해 둔 옵션 이름: sort, bar_width, legend_pos, x_dir, dpi …)과 목록에서 고른 값. 글자 입력(제목 · 출처)은 값 없이 '바꿈'만. 데이터셋 탭 표 수정은 `data_edit`(횟수) | 안 쓰는 옵션 정리, 자주 바꾸는 옵션의 기본값 바꾸기, 설정 묶음 순서 |
| ④ | 출시 전 | `export_fail`(format, 오류 종류), `chart_unavailable`(chart_type, 모자란 열 종류), `login_fail`(method, 오류 코드), `app_error`(화면 이름, 오류 종류 — 메시지 원문 X) | 오류율 지표 완성, 어떤 차트가 데이터 조건 때문에 막히는지 |
| ⑤ | 출시 뒤 | GA4 사용자 속성 `member_status`(guest · member), 로그인 때 `user_id`(BE 회원 번호를 한 번 더 해시한 값 — 이메일 X) | 비회원→회원 전환을 사용자 단위로, 회원의 기기 간 반복 사용. **`user_id`는 방침에 한 줄 더 적어야 해요** |
| ⑥ | 출시 전 | `sign_up`에 `entry`(save · header · start 등 가입 화면에 들어온 곳) | 어떤 순간이 가입을 만드는지 → 가입 권유 위치 |
| ⑦ | 출시 전 | Clarity 태그: `clarity("set", "chart_type", …)`, `member` | 녹화를 차트 종류 · 회원 여부로 걸러 보기 |

## 8. GA4 · Clarity에서 보는 법

### 8-1. 매주 보는 숫자 (한 장)

GA4 탐색 보고서를 아래처럼 만들어 두고, 같은 요일에 지난주와 비교해요. 숫자를 Looker Studio 한 장에 모으면 팀 공유가 쉬워요.

| 숫자 | 계산 |
| --- | --- |
| 주간 활성 사용자 · 새 사용자 비율 | GA4 기본 |
| 업로드 → 다운로드 전환율 | `export_chart` 사용자 ÷ `upload_file` 사용자 |
| 첫 차트까지 평균 시간 | `chart_select`의 `seconds_since_upload` 합계 ÷ 이벤트 수 |
| 업로드 실패율 | `upload_fail` ÷ (`upload_file` + `upload_fail`) |
| 비회원 다운로드 비율 | `export_chart`에서 `member=false` 비율 |
| 가입 수 · 저장 → 가입 전환 | `sign_up`, `save_redirect`(signup) 대비 `sign_up` |
| 4주 재방문율 | 코호트 탐색 |

### 8-2. GA4

- **방문 · 신규 · 재방문**: 보고서 > 개요(활성 사용자 · 새 사용자), 보고서 > **사용자 유지**(새 사용자와 재사용자 추이, 코호트별 유지율). 탐색 > 자유 형식에서 측정기준 '신규/기존' × 활성 사용자.
- **단계별 전환 · 이탈**: 탐색 > **유입경로 탐색**. 단계 = ① 페이지 경로 `/start` 조회 ② `upload_file` ③ `data_check_view` ④ `chart_select` ⑤ `export_open` ⑥ `export_chart`.
  - 처음엔 **폐쇄형**(앞 단계를 거친 사람만)으로 보고, 분석 기준에 '기기 카테고리' · '첫 사용자 소스'를 넣어요(휴대폰에서 더 빠지는지, 인스타에서 온 사람이 다른지).
  - **경과 시간 표시**를 켜면 단계 사이 평균 시간이 나와요.
  - 이탈이 큰 단계에서 **이탈한 사용자로 세그먼트 만들기** → 그 사람들의 '다음 작업'과 Clarity 녹화를 봐요.
- **시간**: 자유 형식 > 행 `chart_type`, 값 `seconds_since_upload` · 이벤트 수(필터: 이벤트 이름 = `chart_select`). 평균 = 합계 ÷ 이벤트 수.
- **차트 유형**: 자유 형식 > 행 `chart_type`, 열 이벤트 이름(`chart_select` · `export_chart`), 값 이벤트 수. 받은 수 ÷ 고른 수가 낮은 차트 = 고르고도 포기한 차트.
- **편집 기능**: 자유 형식 > 행 `section`, 값 이벤트 수(필터 `option_change`) ÷ `editor_open` 수 = 묶음별 사용률.
- **오류**: 자유 형식 > 행 `reason`, `file_type`(필터 `upload_fail`). 탐색 > **경로 탐색**에서 시작점 `upload_fail` → 다시 올렸는지 떠났는지.
- **가입 전환**: 세그먼트(사용자) '`upload_file` 이벤트, `member` = false' → 유입경로(사용자 범위) `upload_file` → `save_click` → `save_redirect` → `sign_up`.
- **반복 사용**: 탐색 > **코호트 탐색**(포함 조건: 첫 터치, 재방문 조건: `export_chart`, 주 단위) — 몇 주 뒤에도 다운로드하러 오는지. 탐색 > 사용자 탐색기로 한 사람의 이벤트 흐름.
- **인스타 효과**: 보고서 > 획득 > 트래픽 획득, 세션 소스 = `instagram`(UTM을 붙여야 보여요).
- 화면을 고쳐 배포한 날은 GA4 보고서 주석이나 EH_TODO에 날짜를 남겨 두고, 2주 전후를 비교해요.

### 8-3. Clarity

- **대시보드**: 분노 클릭(Rage clicks) · 무반응 클릭(Dead clicks) · 과도한 스크롤 · 빠른 되돌아가기(Quick backs) · JavaScript 오류를 페이지별로 봐요. 숫자가 튀는 페이지부터 녹화를 열어요.
- **녹화(Recordings)**: 필터 > Custom events = `upload_fail`(실패한 사람이 그다음 뭘 했나), `export_open`(다운로드 창을 열고 어떻게 했나), Page = `/start`, Device = Mobile.
  GA4와 연결해 두면 GA4 세그먼트(예: 차트 고르기에서 이탈한 사람)에서 녹화로 바로 넘어가요.
- **히트맵(Heatmaps)**: `/start`(올리기 칸 · 튜토리얼 버튼), `/usage`, 홈의 클릭 · 스크롤 히트맵. 편집 툴은 클릭 위치만 보이고 내용은 가려져요.
- 녹화는 **숫자가 이상한 단계를 고른 뒤에** 그 단계 녹화 10개쯤만 봐요. 전체를 훑으면 시간이 많이 들어요.

### 8-4. 숫자 → 개선 예시

| 이렇게 보이면 | 먼저 볼 것 | 고칠 후보 |
| --- | --- | --- |
| `data_check_view` → `chart_select` 이탈이 큼 | `issue_ids`에 많은 규칙, 그 단계 녹화 | 자동 고치기 문구 · 기본 적용, 문제 설명 줄이기 |
| `upload_fail` 중 `reason=type`이 많음 | `file_type` 값(xls · numbers · 없음) | 올리기 칸 안내, 지원 형식 늘리기 검토 |
| `chart_select`는 많은데 `export_chart`가 적은 차트 | 그 차트 편집 녹화, `option_change` 묶음 | 그 차트 기본 설정 · 열 자동 선택 |
| `export_open`에서 `export_chart`로 안 이어짐 | 다운로드 창 녹화, `format` · `dpi` 분포 | 기본 형식 · 해상도, 버튼 문구 |
| 비회원 다운로드는 많은데 가입이 적음 | `save_redirect` 수, 가입 화면 녹화 | 저장 가치 안내, 가입 단계 줄이기 |
| 휴대폰에서만 전환이 낮음 | 기기 카테고리별 유입경로, Mobile 녹화 | 휴대폰 편집 툴 배치 |
