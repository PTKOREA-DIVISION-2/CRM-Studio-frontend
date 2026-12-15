# CRM-Studio-frontend

삼성 제품 CRM 시안을 AI가 단계마다 3개 안으로 만들고, 사람이 골라 다음 단계로 넘기는 도구의 화면이다.
API와 생성 로직은 [CRM-Studio-backend](https://github.com/PTKOREA-DIVISION-2/CRM-Studio-backend)에 있다.

## 스택

Next.js 16 (App Router, `standalone`) · TypeScript 7 · Tailwind CSS v4 · TanStack Query · axios · Orval · Vitest + Testing Library + MSW · ESLint + steiger. 구조는 [Feature-Sliced Design](https://feature-sliced.design)이다.

## 실행

준비물: Node.js 24 이상, pnpm. 백엔드가 `http://127.0.0.1:8000`에 먼저 떠 있어야 한다 (서버 컴포넌트가 첫 데이터를 백엔드에서 받는다).

```bash
pnpm install
pnpm dev        # http://localhost:3000, 로그인하지 않았으면 /login으로 간다
```

| 환경 변수 | 기본값 | 설명 |
|---|---|---|
| `API_ORIGIN` | `http://127.0.0.1:8000` | `/api/*`를 넘길 백엔드 주소 (`next.config.ts` rewrite) |
| `NEXT_PUBLIC_BASE_PATH` | (빈 값) | 배포 경로. 운영은 `/park`. 빌드에 들어가므로 바꾸면 다시 빌드한다 |

## 커밋 전 비밀값 검사

레포가 public이라 비밀값은 올라가기 전에 막는다. 처음 한 번 설치하면 커밋할 때마다 gitleaks가 스테이징된 내용을 검사한다.

```bash
brew install gitleaks
git config core.hooksPath .githooks
```

## 명령

| 명령 | 하는 일 |
|---|---|
| `pnpm api:pull` | 백엔드 main의 `openapi.json`을 받아 API 코드를 다시 만든다. 백엔드 브랜치에서 받으려면 `OPENAPI_REF=<브랜치> pnpm api:pull` |
| `pnpm api` | 지금 있는 `openapi.json`으로 `src/shared/api/generated`를 다시 만든다 |
| `pnpm typecheck` | `next typegen` + `tsc` |
| `pnpm lint` | ESLint + steiger(FSD 레이어 규칙) |
| `pnpm test` | Vitest |
| `pnpm build` | 운영 빌드 |

CI(`.github/workflows/ci.yml`)가 생성 코드 확인, typecheck, lint, test, build를 돌린다. `openapi.json`이 백엔드 main과 다르면 경고를 남긴다.

## 구조 (FSD)

위 레이어는 아래 레이어만 가져온다. 같은 레이어의 다른 slice는 가져오지 않는다. slice는 `index.ts`로만 밖에 내보낸다.

| 레이어 | 맡는 것 | slice |
|---|---|---|
| `app` | 앱 전체 설정 | `providers`(QueryClient, Hydration), `styles`(전역 스타일, 디자인 토큰) |
| `pages` | 화면 하나 = widget 조합 | `login` `run-list` `run-new` `run-detail` `templates` `feedback` |
| `widgets` | 여러 feature·entity를 묶은 화면 블록 | `app-header` `run-list-table` `input-form` `step-panel` `stepper` `preview-pane` `run-footer` `feedback-panel` `template-profile` `feedback-board` |
| `features` | 사용자 행동 하나 | `auth` `create-run` `generate-step` `select-option` `revise-request` `edit-page` … |
| `entities` | 도메인 대상과 표시 | `run` `pod` `copy` `image` `profile` `feedback` |
| `shared` | 도메인을 모르는 공용 코드 | `api`(Orval 생성 코드, axios 인스턴스) `ui` `lib` `config` `server` `test` |

- 루트 `app/`은 Next.js 라우팅만 맡는다 (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`). 각 파일은 `src/pages`의 화면을 가져와 보여 준다.
- 루트 `pages/`는 비워 둔다. Next.js가 `src/pages`를 Pages Router로 읽지 않게 하는 폴더다.
- `proxy.ts`는 세션 쿠키가 있는지만 보고 없으면 `/login`으로 보낸다. 세션이 유효한지는 `(main)/layout.tsx`가 서버에서 `/api/auth/me`로 확인한다.

## 데이터 흐름

```
백엔드 openapi.json ──(Orval)──→ shared/api: 타입 · axios 요청 함수 · Query 훅
서버 컴포넌트: prefetchQuery → <HydrationBoundary>
클라이언트: 생성된 useQuery / useMutation → 성공하면 응답의 RunState로 캐시 갱신
생성 중: run.job이 도는 동안만 2초마다 실행을 다시 읽음
```

- Query 키와 캐시 갱신 함수는 `entities`에 둔다. features는 그 함수를 불러 쓴다.
- 서버 액션은 쓰지 않는다. 변경 요청은 모두 axios + `useMutation`이다.
- `next/image` 최적화는 쓰지 않는다. 생성 이미지는 `/api/files`에서 바로 받는다.
- 화면 상태는 URL과 컴포넌트 상태로 둔다. 전역 상태 라이브러리는 두지 않는다.

## 문서

설계 원칙, 흐름도, 배포·운영은 아직 이전 레포에 있다: [harinsd404/ptk-crm-studio/docs](https://github.com/harinsd404/ptk-crm-studio/tree/main/docs).
