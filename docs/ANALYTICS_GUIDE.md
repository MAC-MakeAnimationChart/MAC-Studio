# GA4 · Clarity 처음 켜는 사람을 위한 안내

GA4와 Microsoft Clarity를 처음 쓰는 사람도 그대로 따라 할 수 있게 적었어요. 순서대로 하면 돼요.
이벤트가 무엇을 뜻하는지는 [ANALYTICS.md](ANALYTICS.md), 방침 문구는 [PRIVACY_ANALYTICS_DRAFT.md](PRIVACY_ANALYTICS_DRAFT.md)에 있어요.

> 메뉴 이름은 2026-12 기준이에요. 한국어 화면을 기준으로 적고, 영어 화면 이름을 괄호에 같이 적었어요. 조금 바뀌었으면 비슷한 이름을 찾아요.
> 공식 문서로 확인한 사실에는 출처를 달았어요. 출처가 없는 부분은 이 프로젝트에서 정한 권장 설정이에요.

## 0. 시작 전에 (순서가 중요해요)

1. **개인정보처리방침 먼저.** 지금 방침 8-②에 "분석 도구를 도입하면 **시행 7일 전에** 고쳐 알린다"고 적혀 있어요.
   방침 수정 · 공지 → 7일 뒤 시행 → 그다음에 3번(환경변수)을 해요.
2. **팀 공용 Google 계정**으로 만들어요. 개인 계정으로 만들면 담당자가 바뀔 때 데이터를 잃어요. 다른 팀원은 '사용자 추가'로 권한만 줘요.
3. 계정을 만들고 설정하는 것(1 · 2번)은 방침 시행 전에 해도 돼요. **ID를 사이트에 넣어 배포하는 순간부터 수집이 시작돼요.**

## 1. GA4 계정 · 속성 만들기 (15분)

1. [analytics.google.com](https://analytics.google.com)에 팀 계정으로 로그인 → **측정 시작**(처음이면) 또는 왼쪽 아래 **관리(톱니, Admin)** → **만들기 > 계정**.
2. 계정 이름: `MAC` → 계정 데이터 공유 설정은 **모두 끈 채로** 다음.
3. 속성 이름: `StudioMac`, 보고 시간대: **대한민국**, 통화: **대한민국 원(₩)** → 다음.
4. 업종 · 규모 고르기 → 비즈니스 목표: '사용자 행동 이해(Understand web and/or app traffic)' → 만들기 → 약관 동의.
5. 데이터 수집 시작 화면에서 플랫폼 **웹** 선택
   - 웹사이트 URL: `https://www.studiomac.co.kr`(실제 운영 주소로)
   - 스트림 이름: `StudioMac Web`
   - **향상된 측정**: 켠 채로 두고, 톱니를 눌러 아래처럼 바꿔요
     - 페이지 조회수: 켜기 → 고급 설정 > **브라우저 기록 이벤트 기반 페이지 변경**(Page changes based on browser history events) 켜기. 이게 꺼져 있으면 화면을 옮겨도 `page_view`가 안 세져요.
     - 스크롤: 켜기
     - 이탈 클릭(외부 링크): 켜기
     - **사이트 검색: 끄기**, **양식 상호작용: 끄기**(이유: [ANALYTICS.md](ANALYTICS.md) 7번)
     - 동영상 참여: 끄기(사이트에 동영상 없음), 파일 다운로드: 켜 두고 DebugView에서 차트 다운로드가 섞이는지 확인
   - **스트림 만들기**
6. '설치 안내' 창이 뜨면 **코드를 붙이지 말고 닫아요.** 사이트가 이미 GA를 불러오게 돼 있어요.
7. 스트림 상세 화면 오른쪽 위 **측정 ID `G-XXXXXXXXXX`**를 복사해 둬요(3번에서 써요).

## 2. GA4 설정 (데이터가 쌓이기 전에, 20분)

대부분의 설정은 **켠 뒤부터만** 적용돼요. 지난 데이터에는 거꾸로 적용되지 않으니 ID를 넣기 전에 해 둬요.

### 2-1. 데이터 보관 14개월
관리 > 데이터 수집 및 수정 > **데이터 보관**(Data retention) > 이벤트 데이터 보관 **14개월** > 저장.
- 표준 속성은 2개월 또는 14개월만 고를 수 있고, 이 값은 **탐색 보고서와 유입경로 보고서**에만 영향을 줘요([Google](https://support.google.com/analytics/answer/7667196)). 기본 2개월이면 두 달 전 퍼널을 못 봐요.

### 2-2. Google 신호 끄기
관리 > 데이터 수집 및 수정 > **데이터 수집** > 'Google 신호 데이터 수집 사용 설정'이 **꺼져 있는지** 확인해요.
켜면 광고 개인 최적화를 켠 Google 로그인 사용자의 정보로 보고서가 넓어져요([Google](https://support.google.com/analytics/answer/9445345)). 방침에 '광고에 쓰지 않는다'고 적을 거라 꺼요.

### 2-3. 데이터 수정(Redact data) — 두 번째 안전장치
관리 > 데이터 스트림 > `StudioMac Web` > 이벤트 아래 **데이터 수정**(Redact data)
- **이메일**: 켜져 있는지 확인(새 속성은 기본으로 켜져 있어요, [Google](https://support.google.com/analytics/answer/13544947))
- **쿼리 매개변수**: 켜고 `code`, `state`, `error`, `error_description`, `token`을 적어요. 이 값들이 주소에 붙으면 GA로 보내기 전에 브라우저에서 지워요(페이지 주소 · 이전 주소 · 링크 주소 등).
- 코드에서 이미 소셜 로그인 콜백 화면에서는 GA를 켜지 않지만, 혹시 다른 경로로 들어올 때를 막는 장치예요. Google은 '최선의 노력' 기능이라고 설명해요.

### 2-4. 내부 트래픽(팀 접속) 빼기
1. 관리 > 데이터 스트림 > `StudioMac Web` > **태그 설정 구성** > (모두 표시) > **내부 트래픽 정의** > 만들기
   - 규칙 이름 `팀`, traffic_type 값 `internal`(기본값), IP 주소 '다음과 같음' + 팀이 쓰는 IP([내 IP 확인](https://www.google.com/search?q=what+is+my+ip))
2. 관리 > 데이터 수집 및 수정 > **데이터 필터** > '내부 트래픽' 필터가 **테스트** 상태인지 봐요.
   - 테스트: 걸러질 데이터에 표시만 해요 → 탐색 보고서에서 '테스트 데이터 필터 이름' 측정기준으로 팀 접속이 잡히는지 확인
   - 확인되면 **활성**으로 바꿔요. 활성은 **영구적으로** 걸러요(되돌릴 수 없어요, [Google](https://support.google.com/analytics/answer/10104470))

### 2-5. 맞춤 정의 41개 등록 (가장 중요)
이벤트에 붙은 값(`chart_type` 등)은 **여기에 등록해야** 보고서에서 보여요. 등록 전에 쌓인 값은 보고서에 나오지 않을 수 있어서 ID를 넣기 전에 해요.

관리 > 데이터 표시 > **맞춤 정의**(Custom definitions) > **맞춤 측정기준 만들기**
- 측정기준 이름 = 이벤트 매개변수 이름 그대로 · 범위 = **이벤트** · 이벤트 매개변수 = 같은 이름

**맞춤 측정기준(이벤트 범위) 27개**

| 매개변수 | 뜻 | 매개변수 | 뜻 |
| --- | --- | --- | --- |
| `chart_type` | 차트 종류 | `option` | 바꾼 설정 이름 |
| `file_type` | 파일 형식 | `option_value` | 고른 값(입력은 custom) |
| `method` | 올린 방법 · 로그인 방식 | `restored` | 되살려 연 편집 툴(`editor_open`에만) |
| `rows` | 행 수 구간 | `exported` | 편집 중 받았는지 |
| `member` | 회원 여부 | `error_type` | 실패 · 오류 종류 |
| `reason` | 실패 · 빈 차트 사유 | `code` | 로그인 · 가입 실패 코드 |
| `fix_id` | 고치기 규칙 | `step` | 가입 실패 단계 |
| `mode` | 고치기 방식 | `trigger` | 가입하러 온 이유 |
| `section` | 설정 묶음 | `resend` | 인증코드 다시 보냄 |
| `format` | 다운로드 형식 | `time_bucket` | 걸린 시간 구간 |
| `dpi` | 해상도 | `edited` | 편집했는지 |
| `from` | 들어온 곳 · 바꾸기 전 차트 | `ok` | 저장 성공 |
| `to` | 바꾼 차트 · 간 곳 | `completed` | 튜토리얼 끝까지 봄 |
| `issue_ids` | 데이터 점검 규칙들 | | |

같은 화면 > **맞춤 측정항목**(범위: 이벤트) **14개**
- 측정 단위 **초**: `seconds_since_upload`, `seconds_in_editor`
- 측정 단위 **표준**: `cols`, `errors`, `warnings`, `fixable`, `count`, `size_mb`, `sections_edited`, `options_changed`, `furthest_step`, `steps`, `available`, `total`

표준 속성 한도는 이벤트 범위 측정기준 50개 · 측정항목 50개예요([Google](https://support.google.com/analytics/answer/10075209)). 등록 뒤 보고서에 나오기까지 24~48시간 걸려요.

### 2-6. 키 이벤트
관리 > 데이터 표시 > **이벤트** > `export_chart`, `sign_up` 옆 **별표**를 눌러 키 이벤트로 표시해요([Google](https://support.google.com/analytics/answer/13128484)).
이벤트가 한 번도 안 들어왔으면 목록에 없어요 → 3번 뒤 DebugView에서 한 번씩 실행한 다음 표시해요. (예전 이름: 전환)

### 2-7. (선택) BigQuery 연결
중앙값 · 사람별 분포처럼 GA 화면에서 안 되는 계산이 필요해지면: 관리 > 제품 링크 > **BigQuery 링크**.
무료 샌드박스는 표가 **60일 뒤 자동 삭제**돼요([Google Cloud](https://docs.cloud.google.com/bigquery/docs/sandbox)). 오래 보려면 결제 계정을 연결해요(사람이 결정).

## 3. Microsoft Clarity 프로젝트 만들기 (10분)

1. [clarity.microsoft.com](https://clarity.microsoft.com) → **Sign in**(팀 Microsoft 또는 Google 계정).
2. **+ New project** → 이름 `StudioMac`, Website URL `https://www.studiomac.co.kr`, 분야 선택 → **Add new project**.
3. 설치 방법 화면에서 **Install manually**를 누르면 코드가 나와요. 코드 끝 `(window, document, "clarity", "script", "abcd1234ef")`의 **마지막 값이 프로젝트 ID**예요.
   코드는 붙이지 말고 ID만 복사해요. 나중에는 **Settings > Overview**에서도 보여요.
4. 설정(왼쪽 위 Settings)
   - **Masking**: **Balanced**(기본) 또는 Strict. **Relaxed는 쓰지 않아요.**
     - Balanced = 숫자와 이메일을 가림, Strict = 화면 글자 전부를 가림. 입력칸은 어느 모드에서든 가려져요. 바꾼 설정은 **새 녹화부터**, 반영까지 최대 1시간([Microsoft](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-masking)).
     - 표 · 차트 · 파일 이름 · 저장 목록은 코드에서 `data-clarity-mask`로 이미 가렸어요(이 속성은 프로젝트 설정보다 우선).
   - **IP blocking** > Block IP address: 팀 IP(IPv4)를 넣어 우리 녹화를 빼요. 반영까지 15분쯤.
   - **Setup > Google Analytics integration > Get started**: 1번의 GA4 속성을 연결해요(GA4 편집 권한 필요). GA4 화면에서 Clarity 녹화로 넘어갈 수 있어요.
   - **Setup > Advanced settings > Cookies**: 켜 둬요(꺼지면 같은 사람의 세션이 이어지지 않아요).
5. 알아 둘 것(Microsoft 공식)
   - 녹화 30일, 즐겨찾기 · 라벨 붙인 녹화와 히트맵 9개월 보관([Microsoft](https://learn.microsoft.com/en-us/clarity/setup-and-installation/data-retention)). 오래 볼 녹화는 즐겨찾기(★)를 눌러요.
   - 유럽(EEA) · 영국 · 스위스 방문자는 2025-10-31부터 동의 신호가 없으면 쿠키 없이 기록해요. 지금은 국내 대상이라 따로 할 일은 없어요.
   - 이용 약관상 건강 · 금융 · 정부 관련 사이트나 18세 미만 대상 사이트에는 쓸 수 없어요(방침 초안의 '법적 검토' 참고).

## 4. 환경변수 넣고 배포하기

`NEXT_PUBLIC_*` 값은 **빌드할 때 코드에 박혀요.** 값을 넣은 뒤 **다시 배포해야** 켜져요. 둘 다 브라우저에 그대로 보이는 공개 값이라 Secret이 아니라 Variable이에요.

1. **운영(EC2, GitHub Actions)**: GitHub 레포 > Settings > Environments > **production** > Environment variables > **Add variable**
   - `NEXT_PUBLIC_GA_ID` = `G-XXXXXXXXXX`
   - `NEXT_PUBLIC_CLARITY_ID` = Clarity 프로젝트 ID
   - ⚠️ `.github/workflows/deploy.yml`에 Clarity 줄이 아직 없어서, 지금은 Clarity ID를 넣어도 운영 빌드에 안 들어가요.
     workflow 권한이 있는 팀원이 [HANDOFF_DEPLOY_CLARITY.md](HANDOFF_DEPLOY_CLARITY.md)의 한 줄을 먼저 넣어야 해요.
   - 적용: 다음 `main` 병합 때 자동 배포되거나, Actions > **Deploy to AWS (EC2)** > Run workflow(배포 권한자가).
2. **Vercel을 같이 쓰는 동안**: Vercel 프로젝트 > Settings > Environment Variables에 같은 두 값을 넣고 **Production만** 체크해요.
   Preview · Development에 넣으면 테스트 방문이 실제 숫자에 섞여요. 저장 뒤 Deployments에서 Redeploy.
3. **로컬 `.env.local`에는 넣지 않아요.** 개발 중에는 브라우저 콘솔의 `[track]` 줄로 확인해요.
4. 인스타 등 홍보 링크에는 UTM을 붙여요: `https://www.studiomac.co.kr/?utm_source=instagram&utm_medium=social&utm_campaign=<캠페인 이름>`

## 5. 켜진 뒤 데이터 확인 (배포 당일, 30분)

### 5-1. GA4가 받는지
1. [tagassistant.google.com](https://tagassistant.google.com) → Add domain → 운영 주소 → Connect. 새 창에서 사이트가 열려요(이 창은 '디버그 모드').
2. GA4 > 관리 > 데이터 표시 > **DebugView**. 새 창에서 아래를 직접 해 보며 이벤트가 순서대로 들어오는지 봐요.
   - 아무 CSV 올리기 → `upload_start`, `upload_file` / 일부러 `.txt` 올리기 → `upload_fail`
   - 다음 → `data_check_view` / 다음 → `chart_pick_view` / 차트 고르고 만들기 → `chart_select`, `editor_open`
   - 설정 몇 개 바꾸기 → `option_change`, 1초 뒤 `option_set` / 다운로드 → `export_start`, `export_chart`
   - 저장 > 회원가입 → `save_redirect`, `editor_leave`, `signup_start`
   - 이벤트를 눌러 값(`chart_type` 등)이 맞는지, **파일 이름 · 열 이름 · 입력한 글자가 어디에도 없는지** 봐요.
3. 보고서 > **실시간**(지난 30분)에도 몇 분 안에 보여요. 일반 보고서는 24~48시간 뒤에 채워져요([Google](https://support.google.com/analytics/answer/11198161)).
4. 2-6의 키 이벤트 별표를 이제 눌러요.

### 5-2. Clarity가 받는지 · 가려졌는지
1. 대시보드는 몇 시간 뒤에 채워져요. Live(실시간) 화면은 바로 보여요.
2. 녹화(Recordings)를 열어 아래 화면에서 **데이터가 가려졌는지 꼭 확인**해요. 하나라도 보이면 바로 ID를 비우고 다시 배포한 뒤 개발자에게 알려요.
   - 시작하기의 파일 카드(파일 이름) · 데이터 확인 표
   - 편집 툴 가운데(차트 · 표 · 요약) · 위 막대 파일 이름 · 설정의 데이터 · 제목 · 출처
   - 마이페이지 데이터셋 목록 · 차트 카드
   - 로그인 · 가입 입력칸
3. Filters > Custom tags에 `chart_type`, `member`, `exported` 등이 보이는지(반영까지 30분~2시간).

## 6. 대시보드 만들기 (한 번, 1시간)

GA4 왼쪽 **탐색**(Explore)에서 아래 보고서를 만들어 이름을 붙여 저장해요. 날짜는 '지난 28일'에서 시작해요.

| 이름 | 기법 | 설정 |
| --- | --- | --- |
| 핵심 · 주간 다운로드 사용자 | 자유 형식 | 측정기준 '주', 측정항목 '총 사용자', 필터 이벤트 이름 = `export_chart`. 선 그래프로 |
| P0 · 업로드→다운로드 퍼널 | 유입경로 탐색 | 단계: ① `upload_start` ② `upload_file` ③ `data_check_view` ④ `chart_pick_view` ⑤ `chart_select` ⑥ `export_start` ⑦ `export_chart`. 폐쇄형, **경과 시간 표시** 켜기, 분석 기준 '기기 카테고리' |
| P0 · 첫 방문자 다운로드율 | 유입경로 탐색 | ① `first_visit` ② `export_chart`(이내 1일). 분석 기준 '첫 사용자 소스' |
| P0 · 걸린 시간 | 자유 형식 | 행 `time_bucket`, 열 이벤트 이름(`chart_select` · `export_chart`), 값 이벤트 수 |
| P0 · 실패율 | 자유 형식 | 행 이벤트 이름(`upload_start` · `upload_file` · `upload_fail` · `export_start` · `export_chart` · `export_fail` · `app_error`), 열 `reason` · `error_type`, 값 이벤트 수 |
| P1 · 재방문 D1·D7·D30 | 코호트 탐색 | 포함 조건 기타 > `export_chart`, 재방문 조건 모든 이벤트, 세부 단위 일별, 계산 표준. 날짜 범위는 두 달 이상 |
| P1 · 차트 유형 | 자유 형식 | 행 `chart_type`, 열 이벤트 이름(`chart_select` · `export_chart` · `chart_empty`), 값 이벤트 수 |
| P1 · 편집 기능 | 자유 형식 | 행 `option`, 열 `option_value`, 값 이벤트 수, 필터 `option_set`. 위에 `section`별 `option_change`도 |
| P1 · 편집 없이 이탈 | 자유 형식 | 행 `edited` · `exported`, 값 이벤트 수, 필터 이벤트 이름 = `editor_leave`(`restored` 필터는 걸지 않아요. 이 값은 `editor_open`에만 있어요) |
| P2 · 가입 전환 | 유입경로 탐색 | ① `signup_start` ② `signup_code_sent` ③ `sign_up`. 분석 기준 `trigger`, 다음 줄에 `signup_fail`의 `step` · `code` |

- 유입경로에서 이탈이 큰 단계를 오른쪽 클릭 > **이탈한 사용자로 세그먼트 만들기** → Clarity 연동이 돼 있으면 그 사람들의 녹화로 넘어갈 수 있어요.
- 탐색 보고서는 만든 사람만 보여요. 오른쪽 위 공유 버튼으로 팀에 공유해요.
- 한 장으로 모으려면 [Looker Studio](https://lookerstudio.google.com)에서 GA4를 데이터 소스로 추가해 위 숫자를 카드로 놓아요(선택).

**Clarity**에서는 Filters로 아래 조건을 만들고 **Save as segment**로 저장해요.
- Custom events `export_open` → 다운로드 창을 연 사람(그중 `exported` 태그가 없는 녹화 = 창을 열고도 못 받은 사람)
- Custom tags `upload_fail` 있음 → 업로드에 실패한 사람
- `chart_empty` = yes → 빈 차트를 본 사람
- Device = Mobile + Page `/start`
- 대시보드의 Rage clicks(분노 클릭) · Dead clicks(반응 없는 클릭) · Quick backs · JavaScript errors가 높은 페이지

## 7. 매주 보는 법 (30분)

1. **핵심 숫자 한 줄**: 주간 다운로드 사용자 수가 지난주보다 늘었나.
2. **P0 퍼널**에서 가장 크게 빠지는 단계 하나를 고르고, 휴대폰 · PC 차이를 봐요.
3. 그 단계의 Clarity 녹화를 **10개만** 봐요(전체를 훑지 않아요).
4. 고칠 것 하나를 정해 EH_TODO나 이슈에 적어요.
5. 고친 것을 배포한 날짜를 GA4 보고서 주석(선 그래프 위 '주석 추가')에 남기고, 2주 전후를 비교해요.

| 이렇게 보이면 | 먼저 볼 것 | 고칠 후보 |
| --- | --- | --- |
| `upload_start` 대비 `upload_file`이 낮음 | `upload_fail`의 `reason` · `file_type` | 올리기 칸 안내, 지원 형식 |
| `data_check_view` → `chart_pick_view` 이탈 | `issue_ids`, 그 단계 녹화 | 자동 고치기 문구 · 기본 적용 |
| `chart_pick_view`의 `available`이 낮은데 이탈이 큼 | 고를 수 있는 차트 수별 이탈 | 데이터 조건 안내, 추천 차트 |
| `chart_select` 대비 `export_chart`가 낮은 차트 | 그 차트의 `option_set` · `chart_empty`, 편집 녹화 | 기본 설정 · 열 자동 선택 |
| `editor_leave`에서 `edited=false, exported=false`가 많음 | 편집 툴 첫 화면 녹화 | 첫 화면 안내, 다운로드 버튼 위치 |
| `export_start` 대비 `export_chart`가 낮음 | `export_fail`의 `error_type`, 브라우저 | 큰 해상도 · TIFF 처리 |
| `signup_start` → `signup_code_sent` 이탈 | `signup_fail`의 `step`, 가입 화면 녹화 | 입력 단계 줄이기, 소셜 가입 강조 |
| 휴대폰에서만 전환이 낮음 | 기기별 퍼널, Mobile 녹화 | 휴대폰 편집 툴 배치 |
