import type { L } from '../i18n';

// 글에서 내려받게 하는 파일. 주소와 용량은 여기 한 곳에서만 고치면 됩니다.
// 글 본문에는 <div data-download="키"></div> 한 줄만 넣습니다. url이 비어 있으면 버튼이 "준비 중"으로 나옵니다.
export const downloads: Record<string, { url: string; label: L; info: L }> = {
  'nap-village': {
    url: 'https://github.com/Kang-Minseokk/Kang-Minseokk.github.io/releases/download/nap-village-test-20270101c/NapVillage_Test_20270101c.zip',
    label: { ko: '게임 내려받기', en: 'Download the game' },
    info: {
      ko: '윈도우용 시험판 · 압축 파일 약 1.8GB · 푼 뒤 약 2.1GB',
      en: 'Windows test build · zip about 1.8 GB · about 2.1 GB unzipped',
    },
  },
};
