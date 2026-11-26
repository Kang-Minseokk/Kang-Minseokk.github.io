import type { L } from '../i18n';

// 로드맵 데이터. 항목을 추가하면 /roadmap/ 차트에 자동으로 그려집니다.
// 기간은 'YYYY-MM' (시작 월 ~ 끝 월, 끝 월 포함), 표시(marks)는 'YYYY-MM-DD' 또는 'YYYY-MM'.

export const axis = { start: '2023-07', end: '2027-01' }; // end는 미포함

export type Lane = 'affiliation' | 'research' | 'project' | 'industry' | 'award';

export const lanes: Record<Lane, string> = {
  affiliation: 'Affiliation',
  research: 'Research',
  project: 'Projects',
  industry: 'Industry',
  award: 'Awards',
};

type Segment = { from: string; to: string };
type Mark = { date: string; label: L };

export const items: { lane: Lane; title: L; sub?: L; segments: Segment[]; marks?: Mark[]; tip?: L }[] = [
  {
    lane: 'affiliation',
    title: { ko: 'Vision AI Lab (VAIL)', en: 'Vision AI Lab (VAIL)' },
    sub: { ko: '한양대학교 ERICA 컴퓨터학부 · 현재', en: 'Hanyang Univ. ERICA · Computer Science · Present' },
    segments: [{ from: '2025-08', to: '2026-11' }],
    tip: { ko: '연구실 소속', en: 'Lab affiliation' },
  },

  {
    lane: 'research',
    title: { ko: '극단적 저비트 최적화', en: 'Extreme Low-Bit Optimization' },
    sub: { ko: '한국연구재단 · 연구원', en: 'National Research Foundation of Korea · Researcher' },
    segments: [{ from: '2025-09', to: '2026-08' }],
    tip: { ko: 'Latent weight 없이 이산 가중치를 직접 갱신하는 학습 알고리즘', en: 'A training algorithm that updates discrete weights directly, without latent weights' },
  },
  {
    lane: 'research',
    title: { ko: '열화상 이상 탐지', en: 'Thermal-Image Anomaly Detection' },
    sub: { ko: '한국산업단지공단 · 연구보조원', en: 'Korea Industrial Complex Corp. · Research Assistant' },
    segments: [{ from: '2025-09', to: '2025-12' }],
    tip: { ko: '후보 모델 전처리 · 평가 (AnomalyDINO)', en: 'Preprocessing and evaluating candidate models (AnomalyDINO)' },
  },
  {
    lane: 'research',
    title: { ko: '페르소나 SLM 비교', en: 'Persona SLM Comparison' },
    sub: { ko: 'ERICA 산학협력단 · 연구보조원', en: 'ERICA Industry-Academic Foundation · Research Assistant' },
    segments: [{ from: '2026-04', to: '2026-05' }],
    tip: { ko: 'BitNet 2B · Mistral 7B · Qwen3 8B · Gemma3 12B 비교 · 검증', en: 'Comparing and validating BitNet 2B, Mistral 7B, Qwen3 8B, Gemma3 12B' },
  },

  {
    lane: 'project',
    title: { ko: '재활 보조 로봇 궤적 분류', en: 'Rehab Robot Trajectory Classification' },
    sub: { ko: '팀 리더', en: 'Team lead' },
    segments: [{ from: '2025-03', to: '2025-06' }],
    marks: [{ date: '2025-12-19', label: { ko: '장려상 · 2025 지능형로봇 WE-Meet 통합 경진대회', en: 'Encouragement Award · 2025 Intelligent Robot WE-Meet Competition' } }],
    tip: { ko: '전처리 · 증강 · 학습 · 평가 파이프라인', en: 'Preprocessing, augmentation, training and evaluation pipeline' },
  },
  {
    lane: 'project',
    title: { ko: 'WisePlate', en: 'WisePlate' },
    sub: { ko: '팀 리더 · AI Modeling Lead', en: 'Team lead · AI modeling lead' },
    segments: [{ from: '2025-07', to: '2026-06' }],
    marks: [
      { date: '2025-12-04', label: { ko: '최우수상 · 2025 SW/ICT/AI 종합학술대회', en: 'Top Prize · 2025 Hanyang SW/ICT/AI Conference' } },
      { date: '2026-06-17', label: { ko: '출품 · 2026 소프트웨어융합 캡스톤 디자인 경진대회', en: 'Exhibited · 2026 Software Convergence Capstone Design Competition' } },
    ],
    tip: { ko: 'On-device 식단 분석 iOS 앱 · App Store 출시', en: 'On-device diet analysis iOS app · released on the App Store' },
  },
  {
    lane: 'project',
    title: { ko: '점자 악보 학습 시스템', en: 'Braille Music Learning System' },
    sub: { ko: 'Frontend · Backend', en: 'Frontend · Backend' },
    segments: [{ from: '2025-09', to: '2025-12' }],
    marks: [{ date: '2026-01', label: { ko: '논문 · HCI Korea 2026 Proceedings 공저 (2026)', en: 'Paper · Co-author, HCI Korea 2026 Proceedings (2026)' } }],
    tip: { ko: 'Dot Pad 촉각 디스플레이 연동 웹 서비스', en: 'Web service integrated with the Dot Pad tactile display' },
  },
  {
    lane: 'project',
    title: { ko: 'AriSori', en: 'AriSori' },
    sub: { ko: '팀 리더 · STT Modeling Lead', en: 'Team lead · STT modeling lead' },
    segments: [{ from: '2026-03', to: '2026-06' }],
    marks: [{ date: '2026-06-19', label: { ko: '수료 · 대학생 일경험 WE-Meet 프로젝트 (한국연구재단)', en: 'Completed · University Work-Experience WE-Meet Project (NRF)' } }],
    tip: { ko: '고려인 한국어 발음교정 · Whisper 파인튜닝', en: 'Korean pronunciation correction for Koryo-saram · Whisper fine-tuning' },
  },

  {
    lane: 'industry',
    title: { ko: '(주)아이핌 AI 개발 인턴', en: 'AIPIM · AI Developer Intern' },
    sub: { ko: '차세대 개발 사업부 · 총 9개월', en: 'Next-Gen Development Division · 9 months total' },
    segments: [{ from: '2023-07', to: '2024-02' }, { from: '2024-08', to: '2024-09' }],
    tip: { ko: 'Chroma DB 기반 RAG 검색 · AWS EC2 / MySQL 웹서비스', en: 'Chroma DB-based RAG retrieval · AWS EC2 / MySQL web service' },
  },

  {
    lane: 'award',
    title: { ko: 'SW 창업 아이디어톤', en: 'SW Startup Ideathon' },
    sub: { ko: '팀 · 한양대학교 ERICA', en: 'Team · Hanyang Univ. ERICA' },
    segments: [],
    marks: [{ date: '2025-11-29', label: { ko: '도전상 · 2025 전국 대학생 SW 창업 아이디어톤', en: 'Challenge Award · 2025 National University SW Startup Ideathon' } }],
  },
  {
    lane: 'award',
    title: { ko: 'AI 커리어-톤', en: 'AI Career-thon' },
    sub: { ko: '팀 · 한양대학교', en: 'Team · Hanyang University' },
    segments: [],
    marks: [{ date: '2025-11-19', label: { ko: '입상 · 2025 AI 커리어-톤 (전공진로설계부문)', en: 'Prize · 2025 AI Career-thon (Major & Career Design)' } }],
  },
];
