import type { L } from '../i18n';
import { GOATCOUNTER_CODE, GOATCOUNTER_SEALED } from '../consts';

// /private/ 대시보드가 쓰는 통계 데이터의 모양과 공급처.
// 지금은 실제 수집 서비스가 연결돼 있지 않아서 "샘플 데이터"를 보여 준다.
// 실제 서비스(GoatCounter, Supabase 등)를 붙일 때는 아래 `Provider`를 구현해 맨 아래 `provider`만 바꾸면 화면은 그대로 쓴다.

export type Range = 7 | 30;
export type Item = { key: string; label: L; value: number };
export type Referrer = { name: string; channel: string; value: number };
export type Page = { path: string; title: L; value: number };
export type Day = { date: string; visitors: number; views: number };

export type Stats = {
  source: 'sample' | 'live';
  hasViews: boolean; // 페이지뷰를 방문자와 따로 알 수 있는가(GoatCounter는 방문 수 하나만 준다)
  range: Range;
  days: Day[]; // 선택한 기간(오래된 날 → 오늘)
  prevDays: Day[]; // 직전의 같은 길이 기간(증감 비교용)
  returning: number | null; // 재방문자 비율 0~1 (모르면 null)
  channels: Item[];
  referrers: Referrer[];
  pages: Page[];
  hours: number[]; // 0~23시 방문 수
  devices: Item[];
  browsers: Item[];
  countries: Item[];
  langs: Item[];
};

export interface Provider {
  load(range: Range): Promise<Stats>;
}

// ---- 샘플 데이터 (항상 같은 값이 나오도록 시드 난수 사용) ----
const mulberry32 = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const split = <T extends { value: number }>(total: number, shares: T[]): T[] => {
  const sum = shares.reduce((a, s) => a + s.value, 0);
  return shares.map((s) => ({ ...s, value: Math.round((s.value / sum) * total) }));
};

const sampleProvider: Provider = {
  async load(range) {
    const rand = mulberry32(920);
    const today = new Date();
    const all: Day[] = [];
    for (let i = 59; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const weekday = d.getDay();
      const season = weekday === 0 || weekday === 6 ? 0.78 : 1.08;
      const trend = 14 + (59 - i) * 0.42;
      const spike = i === 12 ? 2.1 : i === 11 ? 1.5 : 1;
      const visitors = Math.max(3, Math.round(trend * season * spike * (0.8 + rand() * 0.4)));
      all.push({ date: iso(d), visitors, views: Math.round(visitors * (1.5 + rand() * 0.7)) });
    }
    const days = all.slice(60 - range);
    const prevDays = all.slice(60 - range * 2, 60 - range);
    const total = days.reduce((a, d) => a + d.visitors, 0);
    const views = days.reduce((a, d) => a + d.views, 0);

    const L = (ko: string, en: string): L => ({ ko, en });
    const item = (key: string, ko: string, en: string, value: number): Item => ({ key, label: L(ko, en), value });

    return {
      source: 'sample',
      hasViews: true,
      range,
      days,
      prevDays,
      returning: 0.27,
      channels: split(total, [
        item('search', '검색', 'Search', 38),
        item('direct', '직접 방문', 'Direct', 30),
        item('social', 'SNS', 'Social', 14),
        item('github', 'GitHub', 'GitHub', 12),
        item('other', '기타', 'Other', 6),
      ]),
      referrers: split(total, [
        { name: 'google.com', channel: 'search', value: 28 },
        { name: '(direct)', channel: 'direct', value: 30 },
        { name: 'github.com', channel: 'github', value: 12 },
        { name: 'naver.com', channel: 'search', value: 10 },
        { name: 'linkedin.com', channel: 'social', value: 7 },
        { name: 'kakao.com', channel: 'social', value: 4 },
        { name: 't.co', channel: 'social', value: 3 },
        { name: 'daum.net', channel: 'search', value: 2 },
      ]),
      pages: split(views, [
        { path: '/', title: L('홈', 'Home'), value: 40 },
        { path: '/roadmap/', title: L('로드맵', 'Roadmap'), value: 18 },
        { path: '/posts/', title: L('기록', 'Notes'), value: 16 },
        { path: '/posts/hello-world/', title: L('블로그를 시작합니다', 'Starting this blog'), value: 14 },
        { path: '/tags/', title: L('태그', 'Tags'), value: 5 },
      ]),
      hours: split(total, [
        1, 0.6, 0.4, 0.3, 0.3, 0.5, 1, 2, 3.4, 4.4, 5, 5.4, 6, 5.4, 5, 5.2, 5, 4.6, 4.8, 5.4, 6.6, 7.6, 7, 3.6,
      ].map((value) => ({ value }))).map((h) => h.value),
      devices: split(total, [
        item('desktop', '데스크톱', 'Desktop', 58),
        item('mobile', '모바일', 'Mobile', 38),
        item('tablet', '태블릿', 'Tablet', 4),
      ]),
      browsers: split(total, [
        item('chrome', 'Chrome', 'Chrome', 56),
        item('safari', 'Safari', 'Safari', 22),
        item('edge', 'Edge', 'Edge', 9),
        item('whale', 'Whale', 'Whale', 7),
        item('firefox', 'Firefox', 'Firefox', 4),
        item('etc', '기타', 'Other', 2),
      ]),
      countries: split(total, [
        item('kr', '대한민국', 'South Korea', 82),
        item('us', '미국', 'United States', 8),
        item('jp', '일본', 'Japan', 4),
        item('etc', '기타', 'Other', 6),
      ]),
      langs: split(total, [
        item('ko', '한국어', 'Korean', 84),
        item('en', '영어', 'English', 16),
      ]),
    };
  },
};

// ---- GoatCounter (실제 데이터) ----
// 읽기용 API 키는 저장소에 넣지 않는다. 소유자가 대시보드에서 입력하면 이 브라우저의 localStorage에만 저장된다.
const TOKEN_KEY = 'gc-token';
export const canConnect = Boolean(GOATCOUNTER_CODE);
export const getToken = (): string | null => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
export const setToken = (t: string | null) => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch {} };

// ---- 키 암호화(비밀번호로 잠근 키를 저장소에 두고, 비밀번호를 맞게 입력하면 풀어서 쓴다) ----
export const hasSealed = Boolean(GOATCOUNTER_SEALED);
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (t: string) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
const deriveKey = async (pin: string, salt: Uint8Array) => {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
};
export async function sealToken(token: string, pin: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pin, salt);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(token)));
  return [b64(salt), b64(iv), b64(ct)].join('.');
}
export async function openToken(blob: string, pin: string): Promise<string | null> {
  try {
    const [salt, iv, ct] = blob.split('.').map(unb64);
    const key = await deriveKey(pin, salt);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct));
  } catch { return null; }
}
// 비밀번호를 맞게 눌러 열 때, 저장된 암호화 키가 있고 이 브라우저에 키가 없으면 풀어서 저장한다
export async function unlockToken(pin: string) {
  if (!GOATCOUNTER_SEALED || getToken()) return;
  const t = await openToken(GOATCOUNTER_SEALED, pin);
  if (t) setToken(t);
}

export class StatsError extends Error {
  kind: 'auth' | 'network' | 'rate';
  constructor(kind: 'auth' | 'network' | 'rate', message?: string) { super(message ?? kind); this.kind = kind; }
}

// GoatCounter API는 초당 4건 제한이라 요청 간격을 벌려서 순서대로 보낸다.
let lastCall = 0;
const gap = 300;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function gcGet<T>(path: string, params: Record<string, string | number | boolean> = {}): Promise<T> {
  const url = new URL(`https://${GOATCOUNTER_CODE}.goatcounter.com/api/v0${path}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
  for (let attempt = 0; attempt < 4; attempt++) {
    const wait = lastCall + gap - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
    let res: Response;
    try {
      res = await fetch(url, { headers: { Authorization: `Bearer ${getToken()}`, 'Content-Type': 'application/json' } });
    } catch {
      throw new StatsError('network');
    }
    if (res.status === 401 || res.status === 403) throw new StatsError('auth');
    if (res.status === 429) { await sleep((Number(res.headers.get('X-Rate-Limit-Reset')) || 1) * 1000 + 100); continue; }
    if (!res.ok) throw new StatsError('network', `HTTP ${res.status}`);
    return res.json() as Promise<T>;
  }
  throw new StatsError('rate');
}

type GcStat = { id?: string; name: string; count: number; ref_scheme?: string };
type GcTotal = { total: number; stats: { day: string; hourly?: number[]; daily?: number }[] };

const classify = (name: string): string => {
  const n = name.toLowerCase();
  if (!n || /direct|unknown|^\(none\)/.test(n)) return 'direct';
  if (/google|naver|daum|bing|duckduckgo|yahoo|baidu|ecosia|brave|zum/.test(n)) return 'search';
  if (/github/.test(n)) return 'github';
  if (/twitter|^t\.co|^x\.com|facebook|linkedin|instagram|kakao|reddit|youtube|threads|ycombinator|velog|tistory|medium|discord|slack/.test(n)) return 'social';
  return 'other';
};
const CHANNELS: [string, string, string][] = [
  ['search', '검색', 'Search'], ['direct', '직접 방문', 'Direct'], ['social', 'SNS', 'Social'], ['github', 'GitHub', 'GitHub'], ['other', '기타', 'Other'],
];

const regionName = (code: string, fallback: string, lang: 'ko' | 'en') => {
  try { return new Intl.DisplayNames([lang], { type: 'region' }).of(code.toUpperCase()) || fallback; } catch { return fallback; }
};
const languageName = (code: string, fallback: string, lang: 'ko' | 'en') => {
  try { return new Intl.DisplayNames([lang], { type: 'language' }).of(code) || fallback; } catch { return fallback; }
};

// 상위 n개 + 나머지를 "기타"로 묶는다
const withOther = (rows: Item[], total: number, n: number): Item[] => {
  const top = rows.slice(0, n);
  const rest = total - top.reduce((a, r) => a + r.value, 0);
  return rest > 0 ? [...top, { key: 'etc', label: { ko: '기타', en: 'Other' }, value: rest }] : top;
};

const iso8601 = (d: Date) => d.toISOString().replace(/\.\d+Z$/, 'Z');

const goatProvider: Provider = {
  async load(range) {
    const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
    const start = new Date(midnight); start.setDate(start.getDate() - (range - 1));
    const prevStart = new Date(start); prevStart.setDate(prevStart.getDate() - range);
    const end = new Date(); end.setMinutes(0, 0, 0); end.setHours(end.getHours() + 1);
    const cur = { start: iso8601(start), end: iso8601(end) };
    const prev = { start: iso8601(prevStart), end: iso8601(start) };

    const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const toDays = (t: GcTotal, from: Date): Day[] => {
      const byDay = new Map(t.stats.map((x) => [x.day.slice(0, 10), x]));
      return Array.from({ length: range }, (_, i) => {
        const d = new Date(from); d.setDate(d.getDate() + i);
        const k = dateKey(d), row = byDay.get(k);
        const v = row ? (row.daily ?? (row.hourly ?? []).reduce((a, b) => a + b, 0)) : 0;
        return { date: k, visitors: v, views: v };
      });
    };

    // 직렬로 호출(속도 제한 때문). 기간 → 직전 기간 → 상세 항목 순.
    const total = await gcGet<GcTotal>('/stats/total', cur);
    const prevTotal = await gcGet<GcTotal>('/stats/total', prev);
    const hits = await gcGet<{ hits: { path: string; title?: string; count: number; event?: boolean }[] }>('/stats/hits', { ...cur, limit: 8 });
    const refs = await gcGet<{ stats: GcStat[] }>('/stats/toprefs', { ...cur, limit: 50 });
    const browsers = await gcGet<{ stats: GcStat[] }>('/stats/browsers', { ...cur, limit: 6 });
    const locations = await gcGet<{ stats: GcStat[] }>('/stats/locations', { ...cur, limit: 5 });
    const languages = await gcGet<{ stats: GcStat[] }>('/stats/languages', { ...cur, limit: 3 });
    const sizes = await gcGet<{ stats: GcStat[] }>('/stats/sizes', { ...cur, limit: 10 });

    const days = toDays(total, start);
    const prevDays = toDays(prevTotal, prevStart);
    const visitors = days.reduce((a, d) => a + d.visitors, 0);

    // 시간대: 기간 전체의 시간별 방문을 합산(사이트 설정의 시간대 기준)
    const hours = Array(24).fill(0) as number[];
    total.stats.forEach((d) => (d.hourly ?? []).forEach((v, h) => { if (h < 24) hours[h] += v; }));

    // 유입 경로: 이름으로 분류하고, 리퍼러가 없는 방문(직접)은 전체에서 뺀 나머지로 채운다
    const named = refs.stats.filter((r) => r.name && classify(r.name) !== 'direct');
    const namedSum = named.reduce((a, r) => a + r.count, 0);
    const direct = Math.max(0, visitors - namedSum);
    const referrers: Referrer[] = [
      ...(direct > 0 ? [{ name: '(direct)', channel: 'direct', value: direct }] : []),
      ...named.map((r) => ({ name: r.name, channel: classify(r.name), value: r.count })),
    ].sort((a, b) => b.value - a.value);
    const channels: Item[] = CHANNELS.map(([key, ko, en]) => ({
      key, label: { ko, en }, value: referrers.filter((r) => r.channel === key).reduce((a, r) => a + r.value, 0),
    })).filter((c) => c.value > 0);

    const device = { desktop: 0, mobile: 0, tablet: 0 };
    sizes.stats.forEach((r) => {
      const n = r.name.toLowerCase();
      if (/phone/.test(n)) device.mobile += r.count;
      else if (/tablet/.test(n)) device.tablet += r.count;
      else device.desktop += r.count;
    });
    const devices: Item[] = [
      { key: 'desktop', label: { ko: '데스크톱', en: 'Desktop' }, value: device.desktop },
      { key: 'mobile', label: { ko: '모바일', en: 'Mobile' }, value: device.mobile },
      { key: 'tablet', label: { ko: '태블릿', en: 'Tablet' }, value: device.tablet },
    ].filter((d) => d.value > 0);

    const row = (r: GcStat, ko: string, en: string): Item => ({ key: r.id ?? r.name, label: { ko, en }, value: r.count });

    return {
      source: 'live',
      hasViews: false,
      range,
      days,
      prevDays,
      returning: null,
      channels,
      referrers,
      pages: hits.hits.filter((h) => !h.event).map((h) => ({ path: h.path, title: { ko: h.title || h.path, en: h.title || h.path }, value: h.count })),
      hours,
      devices,
      browsers: withOther(browsers.stats.map((r) => row(r, r.name, r.name)), visitors, 5),
      countries: withOther(locations.stats.map((r) => row(r, regionName(r.id ?? '', r.name, 'ko'), regionName(r.id ?? '', r.name, 'en'))), visitors, 4),
      langs: withOther(languages.stats.map((r) => row(r, languageName(r.id ?? '', r.name, 'ko'), languageName(r.id ?? '', r.name, 'en'))), visitors, 3),
    };
  },
};

// 키가 저장돼 있으면 실제 데이터, 아니면 샘플
export const provider: Provider = {
  load: (range) => (canConnect && getToken() ? goatProvider.load(range) : sampleProvider.load(range)),
};
export const sample: Provider = sampleProvider;
