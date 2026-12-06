# 최종 QA — 담당자별 전달 사항

FE에서 할 수 있는 QA 항목은 끝냈어요. 아래는 **다른 사람의 결정·작업이 있어야 이어갈 수 있는 것**입니다.
항목 번호는 `MAC_Studio_최종QA_수정지시서.md`의 번호예요.

## 한눈에 보기

| 담당 | 항목 | 한 줄 요약 | 이어서 할 FE 작업 |
| --- | --- | --- | --- |
| PM | PM-5, PM-2의 `[임시]` 값 | 보관 기간 · 위탁 업체 · 보호책임자 · 시행일 (PM-1은 확정, 문구 반영 완료) | S-08 마무리 |
| PM | PM-3 | 업로드 한도를 CSV로 재는지 JSON으로 재는지 | S-02 |
| 인프라 | S-02, L-02 | 재배포 후 15MB 확인 · `/cta`·`/samples` 200 확인 | S-02의 FE 안내 문구 |
| 백엔드 | S-03 | 목록·조회 API 응답 형태 | S-03, 그다음 S-11 |

---

## 1. PM에게

### PM-1 개인정보 안내 문구 (S-01, L-03)
- **문제:** 랜딩·FAQ·업로드 화면·개인정보처리방침·meta가 모두 "서버로 보내지 않아요"라고 하는데, 로그인한 회원이 저장하면 `POST /api/v1/datasets`로 표 전체가 서버에 올라가요. 이용약관 제4조만 실제와 같아요.
- **정해 주세요:** 아래 제안 문구를 쓸지, 바꿀지.
  > 차트를 만드는 동안 파일은 브라우저에서 처리해요. 회원이 저장을 누른 데이터셋과 차트만 서버에 보관해요.
- **정해지면:** FE가 `content/common.ts`의 `policy`에 한 번만 두고 모든 곳이 가져다 쓰게 바꿔요(랜딩·FAQ·업로드 안내·`/privacy`·meta·OG 이미지). L-03(검색·공유 미리보기를 28종 기준 문구로)도 이때 같이 해요.

### PM-2 개인정보처리방침 본문 (S-08)
- **문제:** `/privacy`가 "확정 전 임시 안내 페이지"인데 회원가입에서는 이 처리방침 동의를 필수로 받고 있어요.
- **정해 주세요(법무 확인 권장):** 수집 항목(이메일, 암호화한 비밀번호, 소셜 로그인 식별자, 저장한 데이터셋·차트·썸네일, 로그인 유지 쿠키, 접속 기록), 처리 목적, 보관 기간(PM-5), 처리 위탁(서버 호스팅, 이메일 인증 발송), 국외 이전 여부, 파기 방법, 이용자 권리와 행사 방법(탈퇴 메뉴), 안전 조치, 개인정보 보호책임자 연락처, 시행일.
- **정해지면:** FE가 `app/privacy/page.tsx`에 게시하고 meta를 바꿔요. Google Analytics를 켤 계획이면 처리방침에 먼저 넣어야 해요.

### PM-3 회원 업로드 한도 기준 (S-02)
- **문제:** 사이트는 **CSV 파일 크기**로, 백엔드는 **JSON으로 바꾼 표 크기**로 10MB를 재요. 그래서 7~10MB CSV는 업로드는 되는데 서버 저장에서 `DATASET_TOO_LARGE`(413)가 나요.
- **정해 주세요:** 어느 쪽 기준으로 맞출지.
  - FE 기준(CSV)으로 통일 → 백엔드 검사를 바꿔야 해요.
  - 백엔드 기준(JSON)으로 통일 → FE 업로드 단계에서 같은 방식으로 미리 검사해요.

### PM-5 저장 데이터 보관 기간 (S-03, S-08)
- 이용약관은 "마지막 수정 후 90일이 지나면 정리될 수 있어요", 지금 코드는 브라우저 사본을 90일 뒤 삭제해요.
- **정해 주세요:** 서버 데이터도 90일 뒤 지울지, 탈퇴 전까지 둘지. 처리방침(PM-2)과 마이페이지 안내 문구에도 들어가요.

---

## 2. 인프라 담당에게

### S-02 업로드 한도(nginx + Next.js 프록시)
- **증상:** 로그인 → 1.3MB CSV(3만 5천 행) 저장 시 `POST /api/v1/datasets`가 **413**. 요청 본문은 약 2MB(표가 JSON이 되면서 1.4~1.5배).
- **진행(12/06):**
  1. nginx(`/etc/nginx/sites-available/mac-studio`)에 `/api/v1/` location(`client_max_body_size 20m`)을 추가해서 **413은 해결**됐어요(2MB·8MB 요청은 401).
  2. 그런데 12MB·15MB는 **500**이었어요. 서버 로그에 "Request body exceeded 10MB for /api/v1/datasets", "Failed to proxy … socket hang up". 원인은 nginx나 백엔드가 아니라 **Next.js rewrites 프록시의 본문 버퍼 한도(기본 10MB)**예요. 10MB CSV는 JSON으로 약 14MB라서 7MB 근처부터 저장이 실패해요.
  3. `next.config.ts`에 `experimental: { proxyClientMaxBodySize: "20mb" }`를 추가했어요(Next 16.4.6이 지원, `tsc`·`build` 통과). **아직 커밋·배포 전.**
- **부탁:**
  1. 위 변경을 커밋·재배포해 주세요.
  2. 배포 후 15MB 요청이 **401**로 바뀌는지 확인(21MB 이상은 413이 정상):
     ```bash
     curl -s -o /dev/null -w "%{http_code}
" -X POST https://www.studiomac.co.kr/api/v1/datasets -H "Content-Type: application/octet-stream" --data-binary @15MB파일
     ```
  3. 저장소 `deploy/nginx.conf`에도 `/api/v1/` 블록(`client_max_body_size 20m`)을 서버와 같게 맞춰 두세요(지금 저장소 쪽은 12m이고 서버 설정과 달라요).

### L-02 랜딩 하단 CTA 배경 이미지 404 — 원인 확인, 코드 수정 완료(재배포만 필요)
- **증상:** `/cta/tiles-1536.webp` 404. `/cta/*`, `/samples/*.csv`(데이터 형식 안내의 샘플 CSV 다운로드), 아이콘들도 같은 이유로 404였을 가능성이 높아요. `logo-mark.png`만 200이었어요.
- **원인:** 서버 `/srv/mac-studio/current/public/` 안에 `public/public/`이 한 겹 더 있었어요. Next.js standalone 출력에 `release/public/`(logo-mark.png)이 이미 있는데, `deploy.yml`의 `cp -r public release/public`이 그 안에 중첩 복사를 만든 배포 스크립트 버그예요.
- **수정:** `.github/workflows/deploy.yml`의 해당 줄을 `mkdir -p release/public` + `cp -r public/. release/public/`로 바꿨어요(아직 커밋 전). 다음 배포부터 정상이에요.
- **서버 임시 조치(사용자 진행):** `public/public/` 내용을 `public/`으로 복사하고 `sudo systemctl restart mac-studio`(standalone 서버가 시작할 때 public 목록을 읽어요).
- **부탁:** 재배포 후 `/cta/tiles-1024.webp`, `/cta/tiles-1536.webp`, `/samples/template.csv`가 200인지만 확인해 주세요. 그 밖에 인프라 담당에게 넘길 일은 없어요.

## 3. 백엔드 담당에게

### S-03 마이페이지 목록·조회 API — 답변 받아 FE 구현 완료(12/06, 서버 연결 확인 전)
- 백엔드 답변(origin/develop ea6fb71 + API.md): 목록 `GET /me/datasets`(page 0부터, 기본 20·최대 50), 폴더별 `GET /datasets/{id}/charts`, 열기 `GET /datasets/{id}`(표 전체, 페이지 없음) + `GET /charts/{id}`(figure). 로컬 데이터 업로드는 `Idempotency-Key`로 가능(차트 추가는 멱등키 없음).
- FE 구현: `lib/saved-pull.ts`. 마이페이지에 들어올 때 ① 서버에 없는 로컬 폴더를 한 번 올리고(폴더마다 UUID 키를 저장해 재시도해도 한 번만 생성) ② 서버 목록으로 이 브라우저 사본을 맞춰요. 저장 공간은 `summary.storageUsedBytes`, 실패하면 빈 목록 대신 "불러오지 못했어요 + 다시 불러오기".
- **백엔드 담당에게 확인할 것**: `thumbnailState`가 `READY` 외에 어떤 값(만드는 중·실패 등)을 갖는지. 지금 FE는 썸네일을 쓰지 않고 표와 figure로 미리보기를 그려요.
- **알려진 한계**: 서버 데이터는 최대 30MiB인데 브라우저 localStorage는 보통 5MB 안팎이라, 큰 데이터를 많이 저장한 회원은 이 브라우저에 다 담지 못해 "다 담지 못했어요" 안내가 떠요. 근본 해결은 목록만 먼저 보여 주고 열 때 서버에서 읽는 방식(IndexedDB 또는 메모리 캐시)이에요.

## 4. 이 문서를 보낸 뒤 FE가 이어서 할 일

1. PM-1 확정 → S-01, L-03 한 번에.
2. PM-2 확정 → S-08.
3. 인프라 한도 반영 + PM-3 → S-02의 FE 쪽(413이면 "파일이 커서 서버에 저장하지 못했어요. 이 기기에만 저장돼 있어요." 안내, 저장 팝오버를 '저장 중' → '이 기기에만 저장됨'으로).
4. 백엔드 응답 형태 확인 → S-03 → S-11.
