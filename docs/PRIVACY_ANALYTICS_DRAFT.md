# 개인정보 처리방침 — GA4 · Clarity 도입 문구 초안 (v2)

> **초안이에요. 확정은 사람이 해요(법적 검토 포함).** 코드(`content/legal.ts`)는 아직 바꾸지 않았어요.
> v2(2026-12-07): 이벤트 30개([ANALYTICS.md](ANALYTICS.md) 2번)를 기준으로 수집 항목을 고치고, v1의 `[확인 필요]`를 Google · Microsoft 공식 문서로 확인했어요.
> 확인 결과는 **A. 공식 문서로 확인한 것 / B. 공식 문서에 없는 것(사실 확인 필요) / C. 법적 검토가 필요한 것**으로 나눴어요. 문구 초안은 D.

## 적용 순서

1. C를 법률 검토로 정하고, B의 빈칸을 채워 D 문구를 확정해요 → `content/legal.ts`의 `privacyBlocks`, 시행일은 `app/privacy/page.tsx`.
2. 지금 방침 8-②의 약속대로 **시행 7일 전에 공지**해요(C-7에 따라 30일일 수 있어요).
3. 시행일이 지나면 `NEXT_PUBLIC_GA_ID` · `NEXT_PUBLIC_CLARITY_ID`를 넣고 배포해요([ANALYTICS_GUIDE.md](ANALYTICS_GUIDE.md) 4번).
4. 나중에 GA4 `user_id`([ANALYTICS.md](ANALYTICS.md) 8번, 보류 중)를 쓰면 1-사에 "회원 번호를 변환한 값"을 더하고 다시 공지해요.

---

## A. 공식 문서로 확인한 것 (2026-12-07 확인)

| # | 항목 | 확인한 내용 | 출처 | v1에서 바뀐 점 |
| --- | --- | --- | --- | --- |
| A1 | GA4 IP 주소 | GA4는 IP 주소를 기록 · 저장하지 않아요. 대략적인 위치를 계산하는 데만 쓰고 버려요 | [Google 2763052](https://support.google.com/analytics/answer/2763052), [12017362](https://support.google.com/analytics/answer/12017362) | 1-사에 'IP는 저장하지 않음' 반영 |
| A2 | GA4 쿠키 | 자사 쿠키 `_ga`(사용자 구분) · `_ga_<컨테이너 ID>`(세션 유지), 둘 다 **2년** | [Google 11397207](https://support.google.com/analytics/answer/11397207) | 8항에 기간 추가 |
| A3 | GA4 보관 기간 | 표준 속성은 2개월 또는 14개월 중 선택. 탐색 · 유입경로 보고서에 적용 | [Google 7667196](https://support.google.com/analytics/answer/7667196) | 그대로(14개월로 설정) |
| A4 | GA4 데이터 수정 | 새 속성은 이메일 수정이 기본으로 켜짐. 지정한 쿼리 매개변수도 브라우저에서 지움(최선의 노력) | [Google 13544947](https://support.google.com/analytics/answer/13544947) | 설정 안내에 반영 |
| A5 | GA4 거부 도구 | 차단 부가 기능 https://tools.google.com/dlpage/gaoptout (Chrome · Safari · Firefox · Edge) | [Google](https://tools.google.com/dlpage/gaoptout) | 그대로 |
| A6 | GA4 처리 위치 | "지리적으로 분산된 데이터센터"에서 처리. 이용자가 사는 나라 밖 서버에서 처리될 수 있음 | [Google 6004245](https://support.google.com/analytics/answer/6004245), [Google 개인정보처리방침](https://policies.google.com/privacy) | **'미국'이라고 적힌 공식 문서는 없어요** → B1 |
| A7 | Clarity 보관 기간 | 녹화 **30일**, 라벨 · 즐겨찾기한 녹화와 히트맵 **9개월** | [Microsoft data-retention](https://learn.microsoft.com/en-us/clarity/setup-and-installation/data-retention) | **v1의 '13개월'은 틀렸어요 → 9개월** |
| A8 | Clarity 쿠키 이름 | 자사 `_clck`(사용자 ID · 설정), `_clsk`(한 세션으로 묶기). Microsoft 도메인 `CLID`, `ANONCHK`, `MR`, `MUID`, `SM` | [Microsoft clarity-cookies](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-cookies) | 8항에 이름 반영(기간은 B3) |
| A9 | Clarity 저장 위치 | Microsoft Azure 클라우드에 저장. Microsoft 개인정보처리방침: 이용자 지역 · 미국 · 그 밖의 나라에서 저장 · 처리될 수 있음 | [Microsoft FAQ](https://learn.microsoft.com/en-us/clarity/faq), [Microsoft 개인정보처리방침](https://www.microsoft.com/en-us/privacy/privacystatement) | 나라는 B2 |
| A10 | Clarity IP | IP 주소로 위치를 추정해요 | [Microsoft FAQ](https://learn.microsoft.com/en-us/clarity/faq) | 저장 여부는 B4 |
| A11 | Clarity 가리기 | 기본 Balanced(숫자 · 이메일 가림), 입력칸은 모든 모드에서 가림, `data-clarity-mask`는 프로젝트 설정보다 우선 | [Microsoft clarity-masking](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-masking) | 1-사 문구 근거 |
| A12 | Clarity 주소 수집 | 쿼리를 포함한 페이지 주소를 수집. 매개변수 가리기는 지원팀 요청으로만 | [Microsoft FAQ](https://learn.microsoft.com/en-us/clarity/faq) | 코드에서 `/auth/*` 제외(ANALYTICS.md 7번) |
| A13 | Clarity 계약 · 역할 | 계약 상대는 Microsoft Corporation(또는 계열사). **"You and Microsoft are independent Controllers"** — 사이트와 Microsoft는 각자 독립된 관리자이고 어느 쪽도 수탁자(processor)가 아님 | [Clarity 이용 약관](https://clarity.microsoft.com/terms) | **v1은 '위탁'으로 적었어요 → C1** |
| A14 | Clarity 고지 의무 | 사이트 방침에 Microsoft가 개인정보를 수집할 수 있다는 것과 Microsoft 개인정보처리방침 링크를 적어야 함 | [Clarity 이용 약관](https://clarity.microsoft.com/terms) | D 8항에 추가 |
| A15 | Clarity 이용 제한 | 건강 · 금융 · 정부 관련 내용이 있는 사이트, 18세 미만 대상 사이트에는 사용 금지 | [Clarity 이용 약관](https://clarity.microsoft.com/terms) | C4 |
| A16 | Clarity 동의 | 2025-10-31부터 EEA · 영국 · 스위스 방문은 동의 신호를 요구(없으면 쿠키 없이 기록) | [Microsoft consent-mode](https://learn.microsoft.com/en-us/clarity/setup-and-installation/consent-mode) | C5 |
| A17 | Microsoft 연락처 | Microsoft Corporation, One Microsoft Way, Redmond, WA 98052, USA. 개인정보 문의: https://go.microsoft.com/fwlink/?linkid=2126612 | [Microsoft 개인정보처리방침](https://www.microsoft.com/en-us/privacy/privacystatement) | 7-다 연락처 반영 |

## B. 공식 문서에 없는 것 (사실 확인 필요 — 법적 판단과 별개)

| # | 빈칸 | 지금 아는 것 | 채우는 방법 |
| --- | --- | --- | --- |
| B1 | GA4 데이터가 이전되는 **나라** | Google은 '전 세계 데이터센터'라고만 적어요. EEA → 미국 이전에 EU-US 데이터 프라이버시 프레임워크를 쓴다는 문서는 있어요([Google](https://business.safety.google/adsdatatransfers/)) | Google 고객지원 · 데이터 처리 약관(GA 관리 > 계정 설정의 데이터 처리 약관)으로 확인. 확인 전에는 D의 `[나라]` 칸을 비워 둬요 |
| B2 | Clarity 데이터가 저장되는 **나라** | 'Azure 클라우드'까지만 공식. 커뮤니티 답변의 '기본 미국'은 비공식 | ClarityMS@microsoft.com 문의 |
| B3 | Clarity 쿠키 **보관 기간** | 공식 표에 기간 칸이 없어요. Microsoft 오픈소스 코드에는 `_clck` 1년, `_clsk` 1일 | 켠 뒤 브라우저 개발자도구 > Application > Cookies에서 실제 만료일을 보고 적어요 |
| B4 | Clarity의 IP **저장 여부** | 위치 추정에 쓴다는 것만 공식 | Microsoft 문의 |
| B5 | GA4 Google 신호의 기본값 | 공식 문서에 없음 | 관리 화면에서 꺼져 있는지 직접 확인(가이드 2-2) |
| B6 | GA4 양식 상호작용이 입력값을 수집하는지 | 매개변수 목록(`form_id` · `form_name` · `form_destination` · `form_submit_text`)에는 입력값이 없지만 명시는 없음 | 끄는 것으로 정했어요(가이드 1-5) |

## C. 법적 검토가 필요한 것 (사실이 확인돼도 사람이 판단)

1. **위탁인가, 제3자 제공인가.** Clarity 약관은 Microsoft를 '독립된 관리자'로 정해요(A13). 개인정보 보호법상 처리위탁(제26조)이 아니라 제3자 제공(제17조)으로 봐야 하는지,
   그렇다면 동의가 필요한지 판단이 필요해요. 지금 방침 '한눈에 보기'의 "제3자에게 제공하지 않으며" 문장과 부딪혀요. GA4도 Google의 역할(수탁자인지)을 같은 기준으로 봐야 해요.
2. **국외 이전(제28조의8).** 동의 없이 '방침 공개'로 할 수 있는 경우에 해당하는지, 이전 국가를 B1 · B2처럼 특정하지 못할 때 어떻게 적을지.
3. **쿠키 식별값 · 화면 기록이 개인정보인지.** 무작위 쿠키 ID와 가린 화면 기록이 다른 정보와 쉽게 결합해 개인을 알아볼 수 있는 정보인지, 행태정보로서 따로 알릴 것이 있는지.
4. **Clarity 이용 제한(A15).** 가입은 만 14세 이상이지만 비회원은 나이를 묻지 않아요. 대학생 대상 서비스를 '18세 미만 대상 사이트'로 보지 않는다는 판단을 남겨 둘지.
5. **쿠키 동의 배너.** 국내 이용자에게 동의 배너 없이 방침 고지만으로 충분한지, 해외(특히 EEA) 홍보를 하면 배너를 둘지.
6. **수집 항목의 세밀함.** '바꾼 설정 이름과 고른 값', '가입 화면 직전 화면 이름'까지 항목으로 나열할지, 묶어서 '서비스 이용 기록'으로 적을지.
7. **공지 기간.** 분석 도구 도입이 '이용자 권리에 중요한 변경'(30일 전 공지)인지, 7일이면 되는지.

---

## D. 문구 초안

`[ ]`는 B를 채우거나 C를 정한 뒤 고칠 칸이에요.

### 한눈에 보기 (바꾸는 줄 · 더하는 줄)

- (바꿈 · C1에 따라) 개인정보를 제3자에게 제공하지 않으며, 서버 운영(AWS), 이메일(Google), 서비스 이용 통계 분석(Google Analytics)만 위탁합니다. `[C1: Clarity를 제3자 제공으로 보면 "다만 서비스 이용 행태 분석을 위해 Microsoft가 자체 관리자로서 정보를 수집합니다(6-2항)" 추가]`
- (추가) 서비스를 개선하기 위해 Google Analytics와 Microsoft Clarity로 방문 기록과 이용 기록을 수집합니다. 올린 파일의 내용, 파일 이름, 열 이름, 차트 제목, 직접 입력한 글자는 수집하지 않습니다.

### 1. 처리하는 개인정보 항목과 목적 — '사' 추가 (바 다음)

**사. 서비스 이용 분석 (자동 수집)**

- 항목(Google Analytics): 쿠키에 저장되는 무작위 식별값, 방문한 페이지 주소와 직전 페이지 주소(유입 경로), 접속 일시와 머문 시간, 기기 종류 · 운영체제 · 브라우저 · 화면 크기 · 언어, 대략적인 지역(국가 · 도시, IP 주소로 추정하며 IP 주소는 저장하지 않음), 아래 서비스 이용 기록
- 항목(Microsoft Clarity): 쿠키에 저장되는 무작위 식별값, 화면 안에서의 마우스 움직임 · 클릭 · 스크롤 · 터치, 이를 다시 재생할 수 있게 만든 화면 기록(입력한 글자와 이용자가 올린 데이터 · 저장한 차트가 보이는 영역은 가린 상태로 기록), 방문한 페이지 주소, 기기 · 브라우저 정보, IP 주소로 추정한 지역, 아래 서비스 이용 기록의 이름과 일부 값(차트 종류, 회원 여부, 다운로드 여부 등)
- 서비스 이용 기록:
  - 파일: 올린 파일의 형식(CSV · XLSX), 올린 방법(끌어 놓기 · 파일 고르기), 행 수 구간(예: 11~50행), 열 개수, 용량을 넘어 실패한 파일의 크기(MB 단위), 업로드 실패 사유
  - 데이터 확인: 데이터 점검 결과의 종류와 개수, 자동 고치기와 되돌리기 사용
  - 차트: 이 데이터로 고를 수 있던 차트 수, 고른 차트 종류와 편집 중 바꾼 차트 종류, 차트를 그릴 수 없던 사유(행 없음 · 날짜 열 없음 · 값 열 없음)
  - 편집: 편집 화면을 연 곳(시작하기 · 마이페이지)과 새로고침 등으로 다시 열었는지, 바꾼 설정의 이름과 목록에서 고른 값(제목 · 출처 · 색 · 숫자처럼 직접 입력한 값은 내용 없이 '직접 입력'으로만 기록), 표를 고쳤는지 여부, 편집 화면에 머문 시간, 편집 · 다운로드 없이 나갔는지
  - 다운로드 · 저장: 내려받은 형식과 해상도, 다운로드 실패 종류, 저장 성공 여부, 저장하려다 로그인 · 가입 화면으로 갔는지
  - 시간: 파일을 올린 뒤 차트 선택 · 다운로드까지 걸린 시간과 그 구간
  - 회원: 로그인 · 가입 방식(이메일 · Google · 카카오 · 네이버), 로그인 · 가입 실패 종류(오류 코드), 인증코드를 다시 보냈는지, 가입 화면에 들어오기 직전 화면의 이름, 회원 여부
  - 기타: 화면 오류의 종류(오류 메시지 제외), 튜토리얼을 본 단계
- 수집하지 않는 정보: 올린 파일의 내용(표의 값), 파일 이름, 열 이름, 차트 제목과 출처 문구 등 직접 입력한 글자, 이메일, 비밀번호, 소셜 로그인 인증 코드
- 목적: 방문자 수와 이용 흐름 통계, 이용자가 어려움을 겪는 화면과 오류 파악, 서비스 화면과 기능 개선
- 회사는 이 정보를 이메일 등 회원 정보와 연결하지 않으며, 광고나 맞춤형 광고에 사용하지 않습니다.

### 3. 개인정보의 보유 기간 — 한 줄 추가

- 서비스 이용 분석 정보: Google Analytics는 수집한 날부터 14개월, Microsoft Clarity는 화면 기록 30일 · 히트맵과 따로 보관 표시한 화면 기록 9개월이 지나면 각 회사가 자동으로 삭제합니다.

### 6. 개인정보 처리의 위탁 — 추가 (C1에 따라 둘 중 하나)

**안 1 — 둘 다 위탁으로 적는 경우**
- 수탁자: Google LLC (Google Analytics) · 위탁 업무: 서비스 이용 통계 분석
- 수탁자: Microsoft Corporation (Microsoft Clarity) · 위탁 업무: 서비스 이용 행태 분석(클릭 · 스크롤 분석, 화면 기록)

**안 2 — Clarity를 따로 적는 경우 (Clarity 약관의 '독립된 관리자'를 따를 때)**
- 수탁자: Google LLC (Google Analytics) · 위탁 업무: 서비스 이용 통계 분석 `[C1: Google의 역할도 확인]`
- (6-2 신설) 회사는 서비스 이용 행태 분석을 위해 Microsoft Clarity를 사용하며, Microsoft Corporation은 1항 사목의 Clarity 항목을 자체 관리자로서 수집 · 처리합니다. 자세한 내용은 Microsoft 개인정보처리방침(https://privacy.microsoft.com/privacystatement)에서 확인할 수 있습니다. `[C1: 동의가 필요하다고 보면 동의 절차와 함께]`

### 7. 개인정보의 국외 이전 — 첫 문장 바꿈, 지금 목록은 '가'로, 나 · 다 추가

회사는 인증 메일 발송과 문의 응대, 서비스 이용 분석을 위해 다음과 같이 개인정보를 국외로 이전합니다.

**가. 이메일 발송과 수신** — 지금 방침의 항목 그대로

**나. 서비스 이용 통계 분석 (Google Analytics)**
- 이전받는 자: Google LLC (연락처: https://support.google.com/policies)
- 이전 국가: `[B1]` (Google이 운영하는 데이터센터 소재 국가)
- 이전 항목: 1항 사목의 Google Analytics 항목
- 이전 시기와 방법: 서비스를 이용하는 동안 네트워크로 수시 전송
- 이전 목적: 서비스 이용 통계 분석
- 보유 · 이용 기간: 수집한 날부터 14개월
- 거부 방법과 효과: 8항의 방법으로 거부할 수 있으며, 거부해도 서비스 이용에는 제한이 없습니다.

**다. 서비스 이용 행태 분석 (Microsoft Clarity)**
- 이전받는 자: Microsoft Corporation (One Microsoft Way, Redmond, WA 98052, USA · 개인정보 문의: https://go.microsoft.com/fwlink/?linkid=2126612)
- 이전 국가: `[B2]` (Microsoft Azure 데이터센터 소재 국가)
- 이전 항목: 1항 사목의 Microsoft Clarity 항목
- 이전 시기와 방법: 서비스를 이용하는 동안 네트워크로 수시 전송
- 이전 목적: 클릭 · 스크롤 분석과 화면 기록을 통한 서비스 개선
- 보유 · 이용 기간: 화면 기록 30일, 히트맵과 따로 보관 표시한 화면 기록 9개월
- 거부 방법과 효과: 8항의 방법으로 거부할 수 있으며, 거부해도 서비스 이용에는 제한이 없습니다.

### 8. 쿠키와 브라우저 저장소 — ② 바꿈, ③ 문장 추가

② 회사는 서비스 이용 통계와 화면 개선을 위해 다음 분석 도구를 사용하며, 이 도구는 쿠키로 1항 사목의 정보를 수집합니다.
- Google Analytics(Google LLC): 방문 · 이용 통계. 쿠키 `_ga`, `_ga_<측정 ID>`(각 2년)
- Microsoft Clarity(Microsoft Corporation): 클릭 · 스크롤 분석과 화면 기록. 쿠키 `_clck`, `_clsk`(`[B3: 기간]`), Microsoft 도메인 쿠키 `CLID`, `ANONCHK`, `MR`, `MUID`, `SM`.
  Microsoft가 수집하는 정보와 그 처리는 Microsoft 개인정보처리방침(https://privacy.microsoft.com/privacystatement)에서 확인할 수 있습니다.

회사는 이 도구를 광고나 맞춤형 광고에 사용하지 않으며, Google Analytics의 광고 기능(Google 신호 데이터)을 사용하지 않습니다.

③ (기존 문장 뒤에 추가) 분석 도구의 쿠키를 거부해도 서비스 이용에는 제한이 없습니다. Google Analytics는 Google이 제공하는 차단 부가 기능(https://tools.google.com/dlpage/gaoptout)으로도 거부할 수 있습니다.

### 14. 개인정보 처리방침의 변경 — 바꿈

이 개인정보 처리방침은 2026년 ○월 ○일부터 적용됩니다. 이전 처리방침(2026년 12월 7일 시행)에서 서비스 이용 분석 도구(Google Analytics, Microsoft Clarity)에 관한 내용(한눈에 보기, 1항 사목, 3항, 6항, 7항, 8항)을 추가했습니다. 내용이 바뀌는 경우 시행 7일 전부터 서비스 공지사항으로 알리며, 이용자 권리에 중요한 변경은 30일 전부터 알립니다.

---

## 검토할 때 같이 볼 것

- 가입 화면의 '(필수) 개인정보 수집 · 이용 동의'(`content/legal.ts` `privacyItems`)는 회원 정보에 관한 동의라 그대로 둬도 되는지(C1 · C3와 함께)
- 이벤트를 더하거나 빼면 1-사 목록을 같이 고쳐요([ANALYTICS.md](ANALYTICS.md) 5번).
