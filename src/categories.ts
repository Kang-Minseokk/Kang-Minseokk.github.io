import type { L } from './i18n';

// hanja에 마우스를 올리면 "reading · label" 이 그 자리에서 번역으로 나온다.
export const CATEGORIES = {
  research: {
    hanja: '大器晚成',
    reading: { ko: '대기만성', en: 'Daegi-manseong' },
    meaning: { ko: '큰 그릇은 늦게 이루어진다', en: 'Great talents mature late' },
    label: { ko: '연구', en: 'Research' },
    desc: { ko: '큰 그릇은 늦게 이루어진다. 연구와 전공 분야의 고민', en: 'Great talents mature late. Thoughts on my research and field.' },
  },
  study: {
    hanja: '日新又日新',
    reading: { ko: '일신우일신', en: 'Ilsin-uilsin' },
    meaning: { ko: '날마다 새로워진다', en: 'Renew yourself, day after day' },
    label: { ko: '공부', en: 'Study' },
    desc: { ko: '날마다 새로워진다. 배운 것의 정리', en: 'Renew yourself, day after day. Notes on what I learn.' },
  },
  thought: {
    hanja: '隨處作主',
    reading: { ko: '수처작주', en: 'Suchu-jakju' },
    meaning: { ko: '어디에 있든 주인이 된다', en: 'Be the master wherever you are' },
    label: { ko: '생각', en: 'Thoughts' },
    desc: { ko: '어디에 있든 주인이 된다. 가치관과 생각', en: 'Be the master wherever you are. Values and thinking.' },
  },
  hobby: {
    hanja: '藏修遊息',
    reading: { ko: '장수유식', en: 'Jangsu-yusik' },
    meaning: { ko: '배우고 닦고, 쉬며 논다', en: 'Learn, cultivate, rest, and play' },
    label: { ko: '취미', en: 'Hobby' },
    desc: { ko: '배우고 닦고, 쉬며 논다. 취미와 일상', en: 'Learn, cultivate, rest, and play. Hobbies and daily life.' },
  },
} as const satisfies Record<string, { hanja: string; reading: L; meaning: L; label: L; desc: L }>;

export type CategoryKey = keyof typeof CATEGORIES;
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as [CategoryKey, ...CategoryKey[]];
