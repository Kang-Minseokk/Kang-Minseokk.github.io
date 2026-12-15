// 글의 시각 디자인(색 분위기·표지 도형·구분선·글자 크기)을 정해진 선택지로만 다룬다.
// AI가 임의의 CSS를 만들지 못하게 하고, 사이트의 절제된 톤이 깨지지 않게 하기 위함이다.
// 색 값 자체는 src/styles/global.css 의 `.post[data-tone=…]` 에 있다.

export const TONES = ['sky', 'sage', 'sand', 'plum', 'coral', 'teal'] as const;
export const COVERS = ['circles', 'waves', 'grid', 'dots'] as const;
export const DIVIDERS = ['line', 'dots', 'wave'] as const;
export const SIZES = ['normal', 'large'] as const;

export type Tone = (typeof TONES)[number];
export type Cover = (typeof COVERS)[number];
export type Divider = (typeof DIVIDERS)[number];
export type Size = (typeof SIZES)[number];

export interface Look {
  tone?: Tone;
  cover?: Cover;
  divider?: Divider;
  size?: Size;
}

export const LABELS = {
  tone: { sky: '하늘', sage: '풀잎', sand: '모래', plum: '자두', coral: '산호', teal: '청록' },
  cover: { circles: '원', waves: '물결', grid: '격자', dots: '점' },
  divider: { line: '선', dots: '점', wave: '물결' },
  size: { normal: '기본', large: '크게' },
} as const;

// 표지·카드 썸네일에 겹치는 도형. 색은 부모의 --pa/--pa2 와 흰색 투명도로만 표현한다.
export function coverSvg(cover: Cover): string {
  const w = 'fill="#fff"';
  let inner = '';
  if (cover === 'circles') {
    inner = `<g ${w}><circle cx="90" cy="150" r="90" opacity=".16"/><circle cx="250" cy="40" r="46" opacity=".2"/><circle cx="430" cy="130" r="64" opacity=".14"/><circle cx="610" cy="40" r="38" opacity=".22"/><circle cx="730" cy="150" r="80" opacity=".16"/></g>`;
  } else if (cover === 'waves') {
    inner = `<g ${w}><path d="M0 120 C100 80 200 160 300 120 S500 80 600 120 S760 150 800 120 V200 H0Z" opacity=".16"/><path d="M0 150 C120 110 220 190 340 150 S560 110 680 150 S780 170 800 150 V200 H0Z" opacity=".18"/><path d="M0 180 C140 150 240 210 380 180 S600 150 720 180 L800 175 V200 H0Z" opacity=".22"/></g>`;
  } else if (cover === 'grid') {
    inner = `<defs><pattern id="cv-g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.2"/></pattern></defs><rect width="800" height="200" fill="url(#cv-g)"/>`;
  } else {
    inner = `<defs><pattern id="cv-d" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="2.6" fill="#fff" fill-opacity=".42"/></pattern></defs><rect width="800" height="200" fill="url(#cv-d)"/>`;
  }
  return `<svg class="cover-art" viewBox="0 0 800 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}

const pick = <T extends string>(list: readonly T[], v: unknown): T | undefined => (list as readonly string[]).includes(v as string) ? (v as T) : undefined;

export function sanitizeLook(raw: any): Look {
  return {
    tone: pick(TONES, raw?.tone),
    cover: pick(COVERS, raw?.cover),
    divider: pick(DIVIDERS, raw?.divider),
    size: pick(SIZES, raw?.size),
  };
}
