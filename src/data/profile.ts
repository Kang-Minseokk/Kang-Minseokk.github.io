import type { L } from '../i18n';

// 메인 화면에 표시되는 프로필 정보. 이 파일만 고치면 됩니다.
// 각 문구는 { ko, en } 두 벌입니다. 비워 두면(빈 문자열, 빈 배열) 해당 항목은 화면에 나타나지 않습니다.

export const profile = {
  name: '강민석',

  // 메인 맨 위의 환영 문구 (이 블로그가 나아가려는 방향). **로 감싼 부분은 형광펜 하이라이트
  welcome: [
    { ko: '어디에서 어떻게 오셨든 **환영합니다**.', en: 'However you got here, **welcome**.' },
    {
      ko: '**찾아온 이유**를 이룰 수 있도록, 이 공간을 만들고 관리합니다.',
      en: 'I build and maintain this space so you can accomplish **what brought you here**.',
    },
  ] as L[],

  // About 위쪽에 한 줄씩 나타나는 비전·가치관 문구 (따옴표는 자동으로 붙고, **로 감싼 부분은 하이라이트)
  vision: [
    {
      ko: '사람들이 마주한 **실제 문제**를 **여러 각도**에서 이해하고, **작동하는 해법을 끝까지 만들어 기여하는 사람**이 되고 싶습니다.',
      en: 'I want to be someone who understands the **real problems** people face from **many angles**, and **sees working solutions through to the end to contribute**.',
    },
  ] as L[],

  // 최근 관심 주제 (요즘 머릿속에 있는 질문이나 주제)
  recentTopics: [
    { ko: 'Latent weight 없는 이산 가중치 직접 갱신', en: 'Updating discrete weights directly, without latent weights' },
    { ko: 'LLM 규모에서의 업데이트 안정화', en: 'Stabilizing updates at LLM scale' },
  ] as L[],

  // 연구·관심 분야 (Interests, 비교적 오래 가는 것)
  interests: [
    { ko: '저비트 · 이산 가중치 학습', en: 'Low-bit & discrete-weight learning' },
    { ko: '거대 신경망 학습 효율화', en: 'Efficient training of large neural networks' },
    { ko: 'On-device AI', en: 'On-device AI' },
    { ko: '음성인식 · HCI', en: 'Speech recognition & HCI' },
  ] as L[],

  // 궁극적으로 지향하는 모습·이상향 (자유롭게 서술)
  ideal: { ko: '', en: '' } as L,

  // 좋아하는 것
  likes: [] as L[],

  contact: {
    github: 'https://github.com/Kang-Minseokk',
    email: 'dreampilot0920 at gmail dot com',
  },
};

// 소개 섹션의 소제목
export const mottoTitle = 'Principles';

// 삶의 기준(좌우명) 기록. 바꿀 때는 지우지 말고 맨 위에 새 항목을 추가하세요.
// 가장 최근(date가 가장 늦은) 항목이 "현재 좌우명"으로 표시됩니다.
// text(한자 등 원문)에 마우스를 올리면 reading · meaning 이 그 자리에서 번역으로 나옵니다.
export const mottos: { date: string; text: string; reading: L; meaning: L; note?: L }[] = [
  {
    date: '2026-11',
    text: '隨處作主',
    reading: { ko: '수처작주', en: 'Suchu-jakju' },
    meaning: { ko: '어디에 있든 주인이 된다', en: 'Be the master wherever you are' },
    note: { ko: '어디에 있든 주인의 자세로.', en: 'Wherever I am, with the stance of a master.' },
  },
  {
    date: '2025-03',
    text: '日新又日新',
    reading: { ko: '일신우일신', en: 'Ilsin-uilsin' },
    meaning: { ko: '날마다 새로워진다', en: 'Renew yourself, day after day' },
    note: { ko: '날마다 새로워지자.', en: 'Let me be renewed every day.' },
  },
];
