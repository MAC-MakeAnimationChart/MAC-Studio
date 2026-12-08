# AWS 배포 가이드 (EC2 + GitHub Actions)

`main` 브랜치에 병합되면 GitHub Actions가 사이트를 빌드해서 EC2 서버에 올리고 다시 시작해요(2026-12-03 결정: ECS·Amplify가 아니라 **EC2**).
서버 작업(1~4번)은 **사람이 한 번만** 하면 되고, 그 뒤로는 `main`에 병합할 때마다 자동으로 배포돼요.

```
GitHub (main 병합) → Actions: lint → build → 서버 폴더 묶기 → SSH로 EC2에 업로드
EC2: nginx(80/443, HTTPS) → Next.js 서버(127.0.0.1:3000, systemd가 관리)
```

관련 파일: `.github/workflows/deploy.yml`(자동 배포), `deploy/deploy.sh`(서버에서 실행되는 교체·되돌리기 스크립트),
`deploy/mac-studio.service`(systemd), `deploy/nginx.conf`(nginx), `next.config.ts`(`NEXT_OUTPUT=standalone`일 때만 서버 폴더를 만들어요).

---

## 1. EC2 만들기

- 리전 **서울(ap-northeast-2)**, 이미지 **Ubuntu 24.04 LTS**, 종류 **x86_64**(예: `t3.small`).
  - **ARM(Graviton, `t4g`)은 쓰지 마세요.** Actions가 x86 서버에서 빌드한 파일을 그대로 올리기 때문이에요.
- 디스크 20GB(gp3). **탄력적 IP(Elastic IP)** 를 붙여서 주소가 바뀌지 않게 하세요.
- 보안 그룹: **80, 443은 모두에게**, **22(SSH)는 키로만 접속**(Actions의 IP가 매번 달라서 IP 제한을 걸 수 없어요).
- SSH 키 쌍(EC2 생성 때 받는 `.pem`)은 관리용이에요. 배포용 키는 아래 4번에서 따로 만들어요.

## 2. DNS

도메인 관리 화면에서 레코드를 추가해요(Route 53이든 도메인 업체든 같아요).

| 이름 | 종류 | 값 |
| --- | --- | --- |
| `www.studiomac.co.kr` | A | EC2의 탄력적 IP |
| `studiomac.co.kr` | A | EC2의 탄력적 IP (nginx가 `www`로 보내 줘요) |

백엔드(`api.studiomac.co.kr`)는 BE 서버 주소로 따로 연결해요([BE_INTEGRATION.md](BE_INTEGRATION.md), EH_TODO 6번).

## 3. 서버 처음 설정 (SSH로 접속해서, 한 번만)

```bash
# 프로그램 설치: Node 22, nginx, certbot
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs nginx certbot python3-certbot-nginx

# 배포용 계정과 폴더
sudo adduser --disabled-password --gecos "" deploy
sudo mkdir -p /srv/mac-studio/releases && sudo chown -R deploy:deploy /srv/mac-studio

# deploy 계정이 서비스를 다시 시작할 수 있게(그 두 명령만 허용)
echo 'deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart mac-studio, /usr/bin/journalctl -u mac-studio *' | sudo tee /etc/sudoers.d/mac-studio
sudo chmod 440 /etc/sudoers.d/mac-studio
```

저장소의 `deploy/` 폴더에서 설정 파일을 서버로 옮겨요(서버에서 `git clone`하거나 내용을 붙여 넣어도 돼요).

```bash
sudo cp deploy/mac-studio.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable mac-studio        # 아직 시작하지 않아요: 첫 배포가 끝나야 폴더가 생겨요

sudo cp deploy/nginx.conf /etc/nginx/sites-available/mac-studio
sudo ln -s /etc/nginx/sites-available/mac-studio /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

# HTTPS 인증서(DNS가 EC2를 가리킨 뒤에 실행). 인증서는 자동으로 갱신돼요.
sudo certbot --nginx -d www.studiomac.co.kr -d studiomac.co.kr
```

## 4. 배포용 SSH 키와 GitHub 설정

**내 컴퓨터에서** 배포 전용 키를 만들어요(비밀번호 없이, 이 용도로만 써요).

```powershell
ssh-keygen -t ed25519 -f mac-studio-deploy -C "github-actions" -N '""'
```

1. `mac-studio-deploy.pub`(공개 키)의 내용을 서버의 `/home/deploy/.ssh/authorized_keys`에 한 줄로 추가해요(`.ssh`는 `chmod 700`, 파일은 `600`, 소유자는 `deploy`).
2. GitHub 저장소 → Settings → **Environments → New environment → `production`** 을 만들어요(필요하면 "Required reviewers"로 배포 승인자를 둘 수 있어요).
3. 그 환경의 **Secrets**에 넣어요.

   | 이름 | 값 |
   | --- | --- |
   | `EC2_HOST` | 탄력적 IP 또는 `www.studiomac.co.kr` |
   | `EC2_USER` | `deploy` |
   | `EC2_SSH_KEY` | `mac-studio-deploy`(비공개 키) 파일의 **전체 내용** |
   | `EC2_KNOWN_HOSTS` | 서버의 지문 한 줄. 믿을 수 있는 컴퓨터에서 `ssh-keyscan -t ed25519 <EC2_HOST>` 실행 결과 |

4. 같은 환경의 **Variables**에 넣어요(브라우저에 그대로 노출되는 공개 값이라 Secret이 아니에요).

   | 이름 | 값 | 비고 |
   | --- | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | `https://www.studiomac.co.kr` | **필수**(비어 있으면 배포가 멈춰요) |
   | `NEXT_PUBLIC_IS_MOCK` | `true`(지금) → 백엔드 연결 후 `false` | 비우면 `true` |
   | `BE_ORIGIN` | `https://api.studiomac.co.kr` | `IS_MOCK`가 `false`일 때 필수. 브라우저에는 안 나가고, Next.js 서버가 `/api/v1/*`를 여기로 넘겨요(빌드 때 값이 박혀요) |
   | `NEXT_PUBLIC_API_BASE` | (비워 두기) | 브라우저가 BE를 직접 부를 때만. 보통 쓰지 않아요 |
   | `NEXT_PUBLIC_TERMS_VERSION` | `v1` | 백엔드의 약관 버전과 같아야 해요 |
   | `NEXT_PUBLIC_GOOGLE_CLIENT_ID` · `NEXT_PUBLIC_KAKAO_CLIENT_ID` · `NEXT_PUBLIC_NAVER_CLIENT_ID` | 개발자 콘솔의 클라이언트 ID | 나중에. 비우면 가짜 로그인 화면 |
   | `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` · `NEXT_PUBLIC_NAVER_SITE_VERIFICATION` | 검색엔진 소유 확인 코드 | 나중에 |
   | `NEXT_PUBLIC_GA_ID` | `G-XXXXXXXXXX` | 개인정보처리방침에 GA를 적은 뒤에 |
   | `NEXT_PUBLIC_CLARITY_ID` | Clarity 프로젝트 ID | 개인정보처리방침에 Clarity를 적은 뒤에. 비우면 불러오지 않아요([ANALYTICS.md](ANALYTICS.md)) |

> **클라이언트 비밀키(secret)는 절대 여기에 넣지 마세요.** 비밀키는 백엔드에만 둬요(CLAUDE.md "하지 말 것").
> `NEXT_PUBLIC_*` 값은 **빌드할 때 코드에 박히므로**, 값을 바꾸면 서버에서 고치는 게 아니라 **다시 배포**해야 적용돼요.

## 5. 첫 배포와 확인

1. GitHub → Actions → **Deploy to AWS (EC2)** → Run workflow(또는 `main`에 병합).
2. 처음 한 번은 서버에서 서비스를 시작해요: `sudo systemctl start mac-studio` (이후 배포는 스크립트가 알아서 다시 시작해요).
3. 확인: `https://www.studiomac.co.kr` 이 열리는지, `npm run seo:check -- https://www.studiomac.co.kr`(배포 마지막 단계에서도 한 번 돌아요. 실패해도 배포는 유지돼요).

## 6. 운영

| 하고 싶은 일 | 방법 |
| --- | --- |
| 실행 상태·로그 | `systemctl status mac-studio`, `journalctl -u mac-studio -n 100` |
| 이전 버전으로 되돌리기 | `ls /srv/mac-studio/releases`로 이전 폴더를 고르고 `ln -sfn /srv/mac-studio/releases/<이전> /srv/mac-studio/current && sudo systemctl restart mac-studio` |
| 새 버전이 안 뜰 때 | `deploy.sh`가 30초 안에 `/robots.txt`가 안 열리면 **자동으로 이전 버전으로 되돌리고** Actions를 실패로 표시해요 |
| 오래된 버전 | 최근 5개만 남기고 자동 삭제돼요 |
| 서버 업데이트 | `sudo apt-get update && sudo apt-get upgrade` (가끔, 재부팅 필요할 수 있음) |

## 7. 알아둘 점

- **서버가 하나라서** 배포하는 몇 초 동안 접속이 잠깐 끊길 수 있어요(무중단 배포가 필요하면 서버 2대 + 로드밸런서로 넓혀야 해요).
- **검색엔진 색인 차단**은 지금 `lib/seo.ts`가 Vercel의 `VERCEL_ENV`를 기준으로 해요. EC2에는 그 값이 없어서 **항상 "운영"으로 판단해 색인을 허용**해요. 스테이징 서버를 따로 만들면 색인을 막는 환경변수를 새로 만들어야 해요.
- Vercel을 쓰는 동안은 같은 코드가 두 곳에서 돌 수 있어요. DNS를 EC2로 바꾼 뒤 확인이 끝나면 Vercel 프로젝트를 멈추세요.
- 비용은 대략 `t3.small` 월 2만 원대 + 디스크·데이터 전송료예요(리전·사용량에 따라 달라요).
- 서버 접속(SSH, 22번)이 인터넷에 열려 있어요. 비밀번호 로그인을 끄고(`PasswordAuthentication no`) 키로만 접속하세요. 더 안전하게 하려면 AWS Systems Manager(SSM)로 바꾸는 방법이 있어요.
