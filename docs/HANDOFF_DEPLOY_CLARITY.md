# 팀원에게: 운영 배포에 Clarity ID 전달하기 (workflow 권한 필요)

PR #61(사용 데이터 이벤트)에 넣으려던 변경 중 `.github/workflows/` 파일은 GitHub의 workflow 권한이 있어야 올릴 수 있어서 빠졌어요.
**workflow 파일을 고칠 권한이 있는 팀원이** 아래 두 곳을 바꿔 주세요. 한 커밋으로 develop에 PR하면 돼요.

## 왜 필요한가

- 사이트는 `NEXT_PUBLIC_CLARITY_ID`가 있을 때만 Clarity를 불러와요(`components/analytics.tsx`가 값을 읽고 `analytics-client.tsx`가 스크립트를 넣어요).
- `NEXT_PUBLIC_*` 값은 **빌드할 때** 코드에 들어가는데, 운영 빌드(`deploy.yml`)의 `env`에는 GA 줄만 있어요.
  그래서 GitHub `production` 환경에 Clarity ID를 넣어도 운영 사이트에는 들어가지 않아요.

## 바꿀 것

### 1. `.github/workflows/deploy.yml` — 한 줄 추가

```diff
       NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: ${{ vars.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }}
       NEXT_PUBLIC_NAVER_SITE_VERIFICATION: ${{ vars.NEXT_PUBLIC_NAVER_SITE_VERIFICATION }}
       NEXT_PUBLIC_GA_ID: ${{ vars.NEXT_PUBLIC_GA_ID }}
+      NEXT_PUBLIC_CLARITY_ID: ${{ vars.NEXT_PUBLIC_CLARITY_ID }}
       NEXT_OUTPUT: standalone
```

### 2. `docs/DEPLOY_AWS.md` — 4번 변수 표에 한 줄 추가 (`NEXT_PUBLIC_GA_ID` 줄 아래)

```diff
    | `NEXT_PUBLIC_GA_ID` | `G-XXXXXXXXXX` | 개인정보처리방침에 GA를 적은 뒤에 |
+   | `NEXT_PUBLIC_CLARITY_ID` | Clarity 프로젝트 ID(영문·숫자 10자 안팎) | 개인정보처리방침에 Clarity를 적은 뒤에. 비우면 Clarity를 불러오지 않아요([ANALYTICS.md](ANALYTICS.md)) |
```

커밋 메시지 예: `fix: 운영 배포 빌드에 NEXT_PUBLIC_CLARITY_ID 전달`

## 안전한가

- **값을 넣기 전에는 아무것도 바뀌지 않아요.** `vars.NEXT_PUBLIC_CLARITY_ID`가 비어 있으면 빈 값으로 빌드되고, 사이트는 지금처럼 Clarity를 불러오지 않아요.
- 이 줄만으로는 데이터 수집이 시작되지 않아요. 수집은 방침 시행 뒤 누군가 `production` 환경 Variables에 ID를 넣고 다시 배포할 때 시작돼요([ANALYTICS_GUIDE.md](ANALYTICS_GUIDE.md) 0번 · 4번).
- Vercel은 GitHub Actions를 거치지 않고 Vercel 환경변수로 빌드해서 이 변경과 상관없어요.

## 확인

1. PR의 변경 파일이 두 개뿐인지(`deploy.yml` 한 줄, `DEPLOY_AWS.md` 한 줄)
2. 합친 뒤 다음 배포의 Actions 로그 > Build 단계 env에 `NEXT_PUBLIC_CLARITY_ID`가 보이는지(값이 없으면 빈칸)
3. ID를 넣은 배포 뒤: 운영 사이트 소스에 `clarity.ms/tag/<ID>`가 있는지, `/auth/callback/*` 화면에는 없는지

(참고: 같은 내용의 커밋이 작업한 사람의 컴퓨터에만 있는 브랜치 `keep/261207-clarity-deploy-env`(커밋 66dc6ef)에 있어요. GitHub에는 올라가 있지 않아요.)
