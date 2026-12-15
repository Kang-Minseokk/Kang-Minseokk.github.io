# Minseok's Blog (Astro + GitHub Pages)

개인 블로그. 사이트: https://kang-minseokk.github.io · 저장소: Kang-Minseokk/Kang-Minseokk.github.io (public)

## 명령
- `npm run dev` 로컬 확인 (http://127.0.0.1:4321). **content 스키마나 `src/content.config.ts`를 바꾸면 `npx astro dev stop` 후 다시 띄워야 반영된다.**
- `npm run build` 정적 빌드 → `dist/`
- 배포: `main`에 push하면 `.github/workflows/deploy.yml`이 빌드해서 Pages에 올린다(약 20초).

## 글 쓰기 (`src/content/posts/*.md`)
파일 이름이 곧 주소(`/posts/<파일이름>/`)이므로 짧은 영문 키워드(1~3단어, 25자 이내, 소문자·하이픈)로 짓는다. 문장 전체를 넣지 않는다.
```yaml
title: ''            # 필수
description: ''      # 필수. 홈 카드와 검색결과에 쓰이는 "한 줄 정리"
pubDate: 2026-11-26  # 필수
category: research   # 필수: research(大器晚成) | study(日新又日新) | thought(隨處作主) | hobby(藏修遊息)
tags: []             # 선택
thumbnail: ''        # 선택: '/images/posts/x.jpg' (public/ 아래). 없으면 색 그라데이션 카드
title_en: ''         # 선택: 영어 모드 제목
description_en: ''   # 선택
draft: false         # true면 배포에서 제외
tone: sky            # 선택: 색 분위기 sky|sage|sand|plum|coral|teal (없으면 사이트 강조색)
cover: waves         # 선택: 표지·카드 도형 circles|waves|grid|dots
divider: dots        # 선택: 구분선 line|dots|wave
size: large          # 선택: 본문 글자 크기 normal|large
```
본문은 한국어. 수식은 `$...$`, `$$...$$`(KaTeX), 코드 블록은 Shiki.

## 구조
- `src/data/profile.ts` 환영 문구, 비전, 관심 키워드, 연락처, 좌우명 기록(mottos). `src/data/roadmap.ts` 로드맵. `src/categories.ts` 분류.
- **모든 사용자 노출 문구는 `{ ko, en }` 두 벌.** `Bi.astro`가 둘 다 렌더링하고 `html[data-lang]`로 한쪽만 보인다(`한/EN` 버튼, localStorage `lang`).
- `Statement.astro`: 문구 블록. `**키워드**`는 형광펜(왼쪽→오른쪽 순서로 칠해짐).
- `Swap.astro`: 한자·라틴어 hover 시 그 자리에서 번역으로 교체(fade 0.8s, 원문 자리는 유지해서 hover가 풀리지 않게 함).
- 홈(`pages/index.astro`)은 두 장면(최근 글 / About·Principles). 스크롤 연동 효과가 있고, **두 장면이 모두 한 화면에 들어올 때만** scroll-snap이 켜진다(작은 화면에서는 자동 해제).
- `PostCards.astro`: 홈은 제목·썸네일·한 줄 정리·날짜만, 기록/분류/태그 페이지는 분류 칩·태그까지.
- 색: `--accent`(라이트 파랑, 다크 클로드 주황 #d97757), `--highlight`. 레이아웃 폭 `--width`.

## 자산 재생성
- 공유 카드 `public/og.png`: 원본 `design/og-card.html` 맨 위 주석의 Chrome 명령.
- 타이틀 한국어 번역 글꼴(4KB 서브셋): `src/styles/global.css` 끝 주석의 `pyftsubset` 명령(번역 문구를 바꾸면 다시 만들어야 함).
- 404 오리: `src/components/DuckSwim.astro` (SVG 애니메이션, 동작 줄이기 설정 존중).

## SEO
- Google/Naver 소유권 확인 메타 태그는 `Base.astro`에 있다(지우지 말 것). `public/robots.txt`, `@astrojs/sitemap`(sitemap-index.xml), RSS(`/rss.xml`), 글 상세에 BlogPosting JSON-LD.

## 작업 규칙
- 사용자가 요청하기 전에는 `git push` 하지 않는다. 커밋 이메일은 이 저장소에 로컬로 GitHub noreply 주소가 설정돼 있다(개인 이메일 노출 금지). 커밋 메시지 끝에 `Co-Authored-By` 줄을 붙인다.
- 시각 효과나 이름처럼 취향이 갈리는 것은 후보를 보여 주고 사용자가 고르게 한다. 절제된 톤을 유지한다(과한 효과, 자기 과시 표현, 큰 제목의 한자 금지).

## 글쓰기 파이프라인 (`/write/`, 비공개)
- 진입: `/private/`을 비밀번호로 연 뒤 "글쓰기" 버튼(`sessionStorage pv-open`이 없으면 `/private/`로 돌려보냄). 진짜 자물쇠는 비밀번호가 아니라 GitHub 토큰.
- 흐름: 순수 텍스트 작성(`[이미지: 파일 | 설명]` `[구분선]` `[소제목: ]` 표시) → Claude가 **디자인 지시서만** 반환(`submit_design` 도구) → 미리보기·자연어 수정 요청 반복 → 게시(GitHub Contents API로 `src/content/posts/`·`public/images/posts/`에 커밋).
- 핵심 원칙: AI는 본문 문장을 쓰지 않는다. 지시서는 문단 번호로만 가리키고, `verifyPreserved`가 서식을 걷은 글자가 원문과 같은지 검사한다. 글자가 바뀌는 길은 사용자가 하나씩 수락한 오탈자 제안뿐.
- 로직은 `src/lib/writer.ts`(순수, Node에서 검사 가능), 화면은 `src/pages/write/index.astro`. 키(Claude API, GitHub fine-grained 토큰: 이 저장소 Contents 읽기/쓰기만)는 브라우저 localStorage에만 저장. 사이트맵에서 제외, noindex.
- 글의 시각 디자인은 `src/lib/look.ts`의 정해진 선택지로만 다룬다(AI가 임의 CSS를 만들지 않음). 색 값은 `global.css`의 `.post[data-tone=…]`. 스키마를 바꿨으니 dev 서버 재시작 필요. 게시 후 대기 화면(오리)은 `/write/`에서 배포 반영을 기다렸다가 홈으로 이동한다.
