---
title: '블로그를 시작합니다: Markdown, 코드, 수식 예시'
title_en: 'Getting started: Markdown, code, and math examples'
description: 'Astro와 GitHub Pages로 만든 블로그의 첫 글. 코드 블록과 LaTeX 수식이 어떻게 보이는지 확인합니다.'
description_en: 'The first post on this Astro + GitHub Pages blog, showing how code blocks and LaTeX math render.'
pubDate: 2026-11-25
category: 'thought'
tags: ['블로그', 'Astro', '예시']
---

안녕하세요! Astro와 GitHub Pages로 블로그를 만들었습니다. 이 글은 **Markdown** 문법이 어떻게 렌더링되는지 보여주는 예시 글입니다. 새 글은 `src/content/posts/` 폴더에 `.md` 파일을 추가하면 됩니다.

## 글 작성 방법

파일 맨 위에 frontmatter를 적습니다.

```markdown
---
title: '글 제목'
description: '목록에 보일 한 줄 설명'
pubDate: 2026-11-25
category: 'research'   # research | study | thought | hobby
tags: ['태그1', '태그2']
draft: false   # true면 배포 시 제외
---
```

## 코드 블록

언어를 지정하면 문법 강조가 적용되고, 다크 모드에서는 색상이 자동으로 바뀝니다.

```python
def fibonacci(n: int) -> int:
    """n번째 피보나치 수를 반환한다."""
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

print([fibonacci(i) for i in range(10)])
```

```ts
const greet = (name: string): string => `안녕하세요, ${name}님!`;
console.log(greet('세계'));
```

인라인 코드는 `npm run dev`처럼 표시됩니다.

## 수식 (LaTeX)

문장 안에서는 $E = mc^2$ 처럼 인라인 수식을 쓸 수 있습니다. 별도 줄에는 블록 수식을 씁니다.

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}, \qquad
\mathbf{A}\mathbf{x} = \lambda \mathbf{x}
$$

## 그 밖의 요소

> 인용문은 이렇게 표시됩니다.

| 항목 | 설명 |
| --- | --- |
| 목록 | 글 목록 페이지 |
| 태그 | 태그별 모아보기 |
| 다크 모드 | 우측 상단 버튼 |

- 순서 없는 목록
- [링크](https://astro.build)도 가능합니다

앞으로 잘 부탁드립니다. 🙌
