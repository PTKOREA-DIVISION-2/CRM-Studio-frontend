@AGENTS.md
@README.md

## 지켜야 할 것

- `src/shared/api/generated`는 Orval이 만든다. 손으로 고치지 않는다. API 모양이 달라야 하면 백엔드를 고치고 `pnpm api:pull`로 받는다.
- `openapi.json`도 손으로 고치지 않는다. 백엔드가 원본이다.
- FSD 레이어 규칙을 지킨다. 다른 slice의 내부 파일을 직접 가져오지 않고 `index.ts`로만 가져온다. `processes` 레이어는 쓰지 않는다.
- `usePathname`, `useSearchParams`는 `next/navigation` 대신 `shared/lib`의 같은 이름 함수를 쓴다. 루트 `pages/` 때문에 Next.js가 null 가능 타입을 준다.
- 화면은 서버 상태를 복제하지 않는다. TanStack Query 캐시가 유일한 사본이다.
- `next build`는 타입 검사를 끄고 돈다 (`typescript.ignoreBuildErrors`, TS 7 때문). 타입은 `pnpm typecheck`로 확인한다.
- `.pnpmfile.cjs`는 typescript-eslint에 TS 6 호환 패키지를 물려 주는 우회다. typescript-eslint가 TS 7을 지원하면 지운다.

## 넣지 않는 라이브러리

이미 직접 구현했거나 번들만 늘리는 것들이다. 새로 넣어야 하면 먼저 이슈로 이야기한다.

| 라이브러리 | 이유 |
|---|---|
| React Hook Form, Zod | 서버가 검증하고 타입은 Orval이 만든다 |
| Zustand 등 전역 상태 | 서버 상태는 Query, 화면 상태는 URL·컴포넌트 상태로 충분하다 |
| dnd-kit | Pod 순서 끌기, 이미지 자르기를 직접 구현해 두었다 |
| sonner, lucide | 토스트와 아이콘을 `shared/ui`에 직접 둔다 |
| shadcn/ui (Radix) | 확인창·모달의 포커스 가두기·Esc를 직접 구현해 두었다 |

## 검사

파일을 고치면 `.claude/hooks/lint.mjs`가 그 파일에 `eslint --fix`를 돌리고, 고치지 못한 오류는 바로 돌려준다. 변경을 마치기 전에 `pnpm typecheck && pnpm lint && pnpm test`를 돌린다. 라우팅·설정을 바꿨으면 `pnpm build`도 돌린다.

## 작업 규칙

- 작업은 GitHub 이슈로 나눈다 (`.github/ISSUE_TEMPLATE/task.md`).
- 브랜치는 `type/#이슈번호` (예: `feat/#12`, `fix/#7`).
- 커밋 메시지는 `type: 한국어로 한 일` (예: `feat: 카피 비교표 추가`). type은 `feat` `fix` `refactor` `perf` `docs` `test` `chore` `ci`.
- PR 본문은 `.github/pull_request_template.md`를 따르고 `close #이슈번호`를 적는다.
- 커밋할 때 `.githooks/pre-commit`(gitleaks)이 돈다. `--no-verify`로 건너뛰지 않는다. 걸리면 그 값을 지우고 다시 커밋한다.
- 코드에 주석을 남기지 않는다. 이름과 구조로 뜻이 드러나게 쓴다. Orval 생성 코드는 그대로 둔다.
