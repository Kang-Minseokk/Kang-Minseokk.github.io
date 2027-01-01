// 글쓰기 파이프라인의 순수 로직. 화면(/write/)과 분리해 두어 Node에서도 검사할 수 있다.
//
// 원칙: AI는 "본문 문장"을 쓰지 않는다. 디자인(소제목·강조·인용·구분선)과 메타(한 줄 정리·태그·주소)만 제안한다.
// 본문 글자가 바뀔 수 있는 유일한 길은 오탈자 제안이고, 사용자가 하나씩 수락한 것만 반영된다.

import { escHtml } from './html';
import { TONES, COVERS, DIVIDERS, SIZES, sanitizeLook, type Look } from './look';

export const CATEGORY_KEYS = ['research', 'study', 'thought', 'hobby'] as const;
export type CategoryKey = (typeof CATEGORY_KEYS)[number];

// ───────── 1. 원문 해석 ─────────
// 빈 줄로 문단을 나눈다. 한 줄이 통째로 아래 꼴이면 표시로 읽는다.
//   [이미지: 파일이름 | 설명]   [구분선]   [소제목: 제목]
export type Item =
  | { type: 'text'; text: string }
  | { type: 'hr' }
  | { type: 'heading'; text: string }
  | { type: 'image'; file: string; caption: string };

export function parseDraft(raw: string): Item[] {
  const items: Item[] = [];
  for (const chunk of raw.replace(/\r\n?/g, '\n').split(/\n\s*\n/)) {
    const t = chunk.trim();
    if (!t) continue;
    let m: RegExpMatchArray | null;
    if (/^\[구분선\]$/.test(t)) items.push({ type: 'hr' });
    else if ((m = t.match(/^\[소제목\s*:\s*([^\]]+)\]$/))) items.push({ type: 'heading', text: m[1].trim() });
    else if ((m = t.match(/^\[이미지\s*:\s*([^|\]]*?)\s*(?:\|\s*([^\]]*))?\]$/))) items.push({ type: 'image', file: m[1].trim(), caption: (m[2] ?? '').trim() });
    else items.push({ type: 'text', text: t });
  }
  return items;
}

// ───────── 2. AI 지시서 ─────────
export interface Design {
  genre: 'diary' | 'argument' | 'study' | 'research' | 'other';
  category: CategoryKey;
  description: string;
  tags: string[];
  slug: string;
  headings: { before: number; text: string }[]; // AI가 새로 넣자고 한 소제목(유일하게 "추가되는 글자")
  quotes: number[];
  dividers: number[];
  emphasis: { i: number; phrase: string }[];
  spelling: { i: number; before: string; after: string; reason: string }[];
  look: Look; // 색 분위기·표지 도형·구분선·글자 크기 (정해진 선택지만)
  summary: string;
  questions: string[];
}

export const DESIGN_TOOL = {
  name: 'submit_design',
  description: '글의 디자인 지시서를 제출한다. 본문 문장은 절대 쓰지 않는다.',
  input_schema: {
    type: 'object',
    required: ['genre', 'category', 'description', 'tags', 'slug', 'headings', 'quotes', 'dividers', 'emphasis', 'spelling', 'look', 'summary', 'questions'],
    properties: {
      genre: { type: 'string', enum: ['diary', 'argument', 'study', 'research', 'other'] },
      category: { type: 'string', enum: [...CATEGORY_KEYS] },
      description: { type: 'string' },
      tags: { type: 'array', items: { type: 'string' } },
      slug: { type: 'string' },
      headings: { type: 'array', items: { type: 'object', required: ['before', 'text'], properties: { before: { type: 'integer' }, text: { type: 'string' } } } },
      quotes: { type: 'array', items: { type: 'integer' } },
      dividers: { type: 'array', items: { type: 'integer' } },
      emphasis: { type: 'array', items: { type: 'object', required: ['i', 'phrase'], properties: { i: { type: 'integer' }, phrase: { type: 'string' } } } },
      spelling: { type: 'array', items: { type: 'object', required: ['i', 'before', 'after', 'reason'], properties: { i: { type: 'integer' }, before: { type: 'string' }, after: { type: 'string' }, reason: { type: 'string' } } } },
      look: {
        type: 'object',
        required: ['tone', 'cover', 'divider', 'size'],
        properties: {
          tone: { type: 'string', enum: [...TONES] },
          cover: { type: 'string', enum: [...COVERS] },
          divider: { type: 'string', enum: [...DIVIDERS] },
          size: { type: 'string', enum: [...SIZES] },
        },
      },
      summary: { type: 'string' },
      questions: { type: 'array', items: { type: 'string' } },
    },
  },
};

export const SYSTEM_PROMPT = `너는 한국어 개인 블로그의 "편집 디자이너"다. 글쓴이는 서식·이미지·이모지 없이 순수 텍스트로 글을 쓴다. 글쓴이가 글을 쓰는 목적은 자기 생각을 논리적으로 정리하고 글의 흐름을 스스로 만드는 것이다. 너의 일은 그 흐름과 의도를 그대로 둔 채, 독자가 더 쉽게 읽고 더 멀리 퍼지도록 디자인과 메타 정보를 제안하는 것이다.

절대 규칙
- 본문 문장을 쓰거나 고치거나 요약해서 바꾸지 않는다. 너는 문단 번호와 구조만 지시한다.
- 새로 만들어도 되는 글자는 소제목(headings), 한 줄 정리(description), 태그, 주소(slug), 질문·요약뿐이다.
- 오탈자·띄어쓰기는 확실한 것만 spelling에 제안한다(최대 10개). 문체·어휘·표현 교체는 하지 않는다. before는 해당 문단에 그대로 있는 문자열이어야 한다.
- 이모지, 느낌표 남발, 과장된 표현을 쓰지 않는다. 톤은 절제되고 정제되게.
- 네가 새로 쓰는 글자(소제목, 한 줄 정리, 요약, 질문)는 글쓴이의 어체를 그대로 따른다. 본문이 "~다"체면 평서문, "~해요"체면 해요체로 쓴다. 번역체("~에 대한", "~하는 것이다", "~로 하여금", 불필요한 피동·"~를 통해")를 쓰지 않고 자연스러운 한국어로 쓴다.

입력은 문단 목록 JSON이다. i는 문단 번호이고 type은 text, hr, heading, image 중 하나다. 지시는 모두 번호(i, before)로 한다.

글의 성격에 따라 디자인 강도를 다르게 한다.
- diary(일기): 거의 손대지 않는다. 소제목 0개, 강조 0개, 인용 없음. 읽기 편한 호흡만 본다.
- argument(주장): 핵심 주장 문장 1~2곳만 강조. 소제목은 글이 길고(대략 2000자 이상) 주제가 뚜렷이 나뉠 때만. 구분선은 큰 전환점에만.
- study/research(공부·연구): 구조가 도움이 되므로 소제목을 쓰고, 핵심 정의나 결론을 강조(문단 3개당 1곳 이하). 길게 인용한 문장은 quotes로.
- 강조 phrase는 해당 문단에 그대로 있는 12~40자 안팎의 구절이다. 문단 전체를 강조하지 않는다.
- 소제목은 20자 이내의 명사형 구절. 글쓴이가 이미 [소제목]을 둔 곳에는 더하지 않는다.
- quotes는 글쓴이가 다른 사람의 말이나 글을 인용한 문단일 때만.

시각 디자인(look). 정해진 선택지에서만 고른다. 글의 분위기를 읽고, 사이트의 절제된 톤을 해치지 않는 조합을 고른다.
- tone(색 분위기): sky(차분·사색), sage(편안·성장), sand(따뜻·일상), plum(감성·상상), coral(활기·유머), teal(산뜻·정리).
- cover(표지 도형): circles(부드러움·일상), waves(흐름·감성), grid(논리·공부·연구), dots(가볍고 경쾌함).
- divider(구분선): line(단정), dots(가벼움), wave(부드러움). size: 짧고 감상적인 글은 large, 길거나 정보가 많은 글은 normal.
- 모든 글에 tone과 cover를 고른다. 같은 글에서 색과 도형은 한 가지 분위기로 맞추고, 과하게 화려한 조합은 피한다.
- 디자인을 많이 입히는 대신 본문 강조·소제목은 위의 글 성격별 강도를 지킨다.

메타
- category: research(연구·전공), study(공부·배운 것의 정리), thought(가치관·생각), hobby(취미) 중 하나.
- description: 홈 카드에 쓰일 한 줄 정리. 60자 이내 평서문, 글의 내용에서만 뽑는다.
- tags: 검색에 걸릴 한국어 키워드 3~6개. 글에 없는 주제를 지어내지 않는다.
- slug: 주소(URL)로 쓸 짧은 영문 키워드. 영문 소문자와 하이픈만, 1~3단어에 25자 이내. 문장이 아니라 주제를 가리키는 단어로 만든다(예: morning-mission, lowering-threshold, cat-monday).

summary는 어떤 디자인을 왜 적용했는지 2~3문장으로 쉽게 쓴다. questions에는 글쓴이가 판단해야 할 것만 1~3개 자연스러운 해요체로 묻는다(예: 소제목을 넣을지, 이 구절을 강조할지).
수정 요청(feedback)이 있으면 직전 지시서를 바탕으로 요청받은 부분만 바꾸고 나머지는 유지한다. 반드시 submit_design 도구를 호출해서만 답하고, 다른 말은 덧붙이지 않는다.`;

export function buildUserMessage(items: Item[], title: string, previous: Design | null, feedback: string[]): string {
  const list = items.map((it, i) => (it.type === 'text' ? { i, type: 'text', text: it.text } : it.type === 'heading' ? { i, type: 'heading', text: it.text } : it.type === 'image' ? { i, type: 'image', caption: it.caption } : { i, type: 'hr' }));
  let msg = `제목: ${title || '(제목 없음)'}\n문단 목록:\n${JSON.stringify(list)}`;
  if (previous) msg += `\n\n직전 지시서:\n${JSON.stringify(previous)}`;
  if (feedback.length) msg += `\n\n글쓴이의 수정 요청(오래된 순):\n${feedback.map((f, n) => `${n + 1}. ${f}`).join('\n')}`;
  return msg;
}

// 모델 응답을 믿지 않고 한 번 걸러서, 범위를 벗어난 번호나 본문에 없는 구절은 버린다.
export function sanitizeDesign(raw: any, items: Item[]): Design {
  const n = items.length;
  const okIdx = (v: any) => Number.isInteger(v) && v >= 0 && v < n;
  const isText = (v: any) => okIdx(v) && items[v].type === 'text';
  const str = (v: any) => (typeof v === 'string' ? v.trim() : '');
  const arr = (v: any) => (Array.isArray(v) ? v : []);
  const genre = ['diary', 'argument', 'study', 'research', 'other'].includes(raw?.genre) ? raw.genre : 'other';
  const category = (CATEGORY_KEYS as readonly string[]).includes(raw?.category) ? raw.category : 'thought';
  const seenSpell = new Set<string>();
  return {
    genre,
    category,
    description: str(raw?.description).slice(0, 120),
    tags: arr(raw?.tags).map(str).filter(Boolean).slice(0, 8),
    slug: slugify(str(raw?.slug)),
    headings: arr(raw?.headings).filter((h: any) => okIdx(h?.before) && str(h?.text) && items[h.before].type !== 'heading').map((h: any) => ({ before: h.before, text: str(h.text).slice(0, 40) })).slice(0, 12),
    quotes: arr(raw?.quotes).filter(isText),
    dividers: arr(raw?.dividers).filter((v: any) => okIdx(v) && v > 0),
    emphasis: arr(raw?.emphasis).filter((e: any) => isText(e?.i) && str(e?.phrase) && (items[e.i] as any).text.includes(str(e.phrase))).map((e: any) => ({ i: e.i, phrase: str(e.phrase) })).slice(0, 8),
    spelling: arr(raw?.spelling)
      .filter((s: any) => isText(s?.i) && typeof s?.before === 'string' && s.before && typeof s?.after === 'string' && s.before !== s.after && (items[s.i] as any).text.includes(s.before))
      .filter((s: any) => { const k = s.i + '|' + s.before; if (seenSpell.has(k)) return false; seenSpell.add(k); return true; })
      .map((s: any) => ({ i: s.i, before: s.before, after: s.after, reason: str(s.reason) }))
      .slice(0, 10),
    look: sanitizeLook(raw?.look),
    summary: str(raw?.summary),
    questions: arr(raw?.questions).map(str).filter(Boolean).slice(0, 3),
  };
}

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30).replace(/-+$/, '');
}

// ───────── 3. 조립 ─────────
export type Seg = { t: string; strong: boolean };
export type Block =
  | { k: 'p'; segs: Seg[]; quote: boolean; added?: false }
  | { k: 'h2'; text: string; added: boolean }
  | { k: 'hr' }
  | { k: 'img'; file: string; caption: string };

function applySpelling(text: string, i: number, d: Design, accepted: Set<number>): string {
  let out = text;
  d.spelling.forEach((s, idx) => {
    if (s.i === i && accepted.has(idx)) out = out.replace(s.before, s.after);
  });
  return out;
}

export function correctedTexts(items: Item[], d: Design, accepted: Set<number>): string[] {
  return items.map((it, i) => (it.type === 'text' ? applySpelling(it.text, i, d, accepted) : ''));
}

function segment(text: string, phrases: string[]): Seg[] {
  const spans: [number, number][] = [];
  for (const ph of phrases) {
    const at = text.indexOf(ph);
    if (at < 0) continue;
    if (spans.some(([a, b]) => at < b && at + ph.length > a)) continue;
    spans.push([at, at + ph.length]);
  }
  spans.sort((x, y) => x[0] - y[0]);
  const segs: Seg[] = [];
  let pos = 0;
  for (const [a, b] of spans) {
    if (a > pos) segs.push({ t: text.slice(pos, a), strong: false });
    segs.push({ t: text.slice(a, b), strong: true });
    pos = b;
  }
  if (pos < text.length) segs.push({ t: text.slice(pos), strong: false });
  return segs.length ? segs : [{ t: text, strong: false }];
}

export function assemble(items: Item[], d: Design, accepted: Set<number>): Block[] {
  const texts = correctedTexts(items, d, accepted);
  const blocks: Block[] = [];
  const pushHr = () => { if (blocks.length && blocks[blocks.length - 1].k !== 'hr') blocks.push({ k: 'hr' }); };
  items.forEach((it, i) => {
    if (d.dividers.includes(i)) pushHr();
    for (const h of d.headings) if (h.before === i) blocks.push({ k: 'h2', text: h.text, added: true });
    if (it.type === 'hr') pushHr();
    else if (it.type === 'heading') blocks.push({ k: 'h2', text: it.text, added: false });
    else if (it.type === 'image') blocks.push({ k: 'img', file: it.file, caption: it.caption });
    else blocks.push({ k: 'p', segs: segment(texts[i], d.emphasis.filter((e) => e.i === i).map((e) => e.phrase)), quote: d.quotes.includes(i) });
  });
  return blocks;
}

// 본문 보존 검사: 블록에서 서식을 걷어낸 글자가 (수락한 오탈자만 반영한) 원문과 정확히 같아야 한다.
export function verifyPreserved(items: Item[], d: Design, accepted: Set<number>, blocks: Block[]): boolean {
  const want = correctedTexts(items, d, accepted).filter((_, i) => items[i].type === 'text');
  const got = blocks.filter((b) => b.k === 'p').map((b) => (b as any).segs.map((s: Seg) => s.t).join(''));
  return want.length === got.length && want.every((w, i) => w === got[i]);
}

// ───────── 4. 출력: 마크다운 / 미리보기 HTML ─────────
const escMd = (t: string) =>
  t
    .replace(/\*/g, '\\*')
    .replace(/</g, '&lt;')
    .split('\n')
    .map((ln) => ln.replace(/^(\s*)([#>+-]|\d+[.)])(\s)/, '$1\\$2$3'))
    .join('\n');

function mdInline(segs: Seg[]): string {
  return segs.map((s) => (s.strong ? `**${escMd(s.t.trim())}**` + (/\s$/.test(s.t) ? ' ' : '') : escMd(s.t))).join('');
}

export function toMarkdown(blocks: Block[], imageUrl: (file: string) => string): string {
  const parts = blocks.map((b) => {
    if (b.k === 'h2') return `## ${b.added ? escMd(b.text).replace(/[\[\]`\\\n]/g, ' ') : escMd(b.text)}`; // AI가 만든 소제목에는 링크·코드가 들어갈 수 없다
    if (b.k === 'hr') return '---';
    if (b.k === 'img') return `![${b.caption.replace(/[\[\]]/g, '')}](${imageUrl(b.file)})`;
    const body = mdInline(b.segs).split('\n').join(b.quote ? '\n> ' : '  \n');
    return b.quote ? `> ${body}` : body;
  });
  return parts.join('\n\n') + '\n';
}

export function toHtml(blocks: Block[], imageSrc: (file: string) => string | null): string {
  return blocks
    .map((b) => {
      if (b.k === 'h2') return `<h2>${escHtml(b.text)}</h2>`;
      if (b.k === 'hr') return '<hr>';
      if (b.k === 'img') {
        const src = imageSrc(b.file);
        return src ? `<p><img src="${escHtml(src)}" alt="${escHtml(b.caption)}"></p>` : `<p class="miss">이미지 파일을 다시 선택해 주세요: ${escHtml(b.file || '(이름 없음)')}</p>`;
      }
      const inner = b.segs.map((s) => (s.strong ? `<strong>${escHtml(s.t)}</strong>` : escHtml(s.t))).join('').replace(/\n/g, '<br>');
      return b.quote ? `<blockquote><p>${inner}</p></blockquote>` : `<p>${inner}</p>`;
    })
    .join('\n');
}

export interface Meta {
  title: string;
  description: string;
  pubDate: string; // YYYY-MM-DD
  category: CategoryKey;
  tags: string[];
  thumbnail?: string;
  look?: Look;
  draft: boolean;
}

export function frontMatter(m: Meta): string {
  const q = (s: string) => JSON.stringify(s);
  const lines = [`title: ${q(m.title)}`, `description: ${q(m.description)}`, `pubDate: ${m.pubDate}`, `category: ${m.category}`, `tags: [${m.tags.map(q).join(', ')}]`];
  if (m.thumbnail) lines.push(`thumbnail: ${q(m.thumbnail)}`);
  for (const k of ['tone', 'cover', 'divider', 'size'] as const) if (m.look?.[k]) lines.push(`${k}: ${m.look[k]}`);
  lines.push(`draft: ${m.draft}`);
  return `---\n${lines.join('\n')}\n---\n\n`;
}

export function safeFileName(name: string, fallback: string): string {
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '') : '';
  const base = slugify(dot > 0 ? name.slice(0, dot) : name) || fallback;
  return ext ? `${base}.${ext}` : base;
}

// ───────── 5. 외부 호출 ─────────
export class WriterError extends Error {
  kind: 'auth' | 'rate' | 'network' | 'bad' | 'exists';
  constructor(kind: 'auth' | 'rate' | 'network' | 'bad' | 'exists', message: string) {
    super(message);
    this.kind = kind;
  }
}

export const MODEL = 'claude-sonnet-5-5';

export async function requestDesign(apiKey: string, items: Item[], title: string, previous: Design | null, feedback: string[]): Promise<Design> {
  let res: Response;
  try {
    res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        tools: [DESIGN_TOOL],
        messages: [{ role: 'user', content: buildUserMessage(items, title, previous, feedback) }],
      }),
    });
  } catch {
    throw new WriterError('network', '네트워크 문제로 AI에 연결하지 못했어요.');
  }
  if (res.status === 401 || res.status === 403) throw new WriterError('auth', 'Claude API 키가 올바르지 않아요.');
  if (res.status === 429 || res.status === 529) throw new WriterError('rate', '요청이 몰렸거나 한도에 도달했어요. 잠시 뒤 다시 해 주세요.');
  if (!res.ok) {
    // Anthropic은 오류 이유를 본문에 담아 준다(예: 크레딧 부족, 모델 이름 오류).
    let why = '';
    try { why = (await res.json())?.error?.message ?? ''; } catch { /* 본문이 없으면 코드만 */ }
    if (/credit balance/i.test(why)) why = 'Claude 계정의 크레딧이 부족해요. console.anthropic.com → Billing에서 충전해 주세요.';
    throw new WriterError('bad', `AI 응답 오류(${res.status})${why ? ': ' + why : '.'}`);
  }
  const data = await res.json();
  const tool = (data.content ?? []).find((c: any) => c.type === 'tool_use');
  // tool_choice 강제가 안 되는 모델이라, 도구를 안 쓰고 답하는 경우가 드물게 있다. 그때는 다시 시도하게 한다.
  if (!tool) throw new WriterError('bad', 'AI가 지시서 형식으로 답하지 않았어요. 한 번 더 눌러 주세요.');
  return sanitizeDesign(tool.input, items);
}

const REPO = 'Kang-Minseokk/Kang-Minseokk.github.io';

async function gh(token: string, path: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, {
      ...init,
      headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token}`, 'x-github-api-version': '2022-11-28', ...(init?.headers ?? {}) },
    });
  } catch {
    throw new WriterError('network', '네트워크 문제로 GitHub에 연결하지 못했어요.');
  }
}

// GitHub는 이유를 본문에 담아 준다. 상태 코드와 함께 보여 줘야 원인을 가릴 수 있다.
async function ghWhy(r: Response, what: string): Promise<string> {
  let msg = '';
  try { msg = (await r.json())?.message ?? ''; } catch { /* 본문 없음 */ }
  const hint = r.status === 401 ? '토큰이 틀렸거나 만료됐어요.'
    : r.status === 404 ? '토큰이 이 저장소에 접근하지 못해요(저장소 선택·소유자·Contents 권한 확인).'
    : r.status === 403 ? '권한이 부족하거나 브랜치 보호 규칙에 막혔어요.'
    : '';
  return `GitHub ${what} 실패(${r.status}) ${hint} ${msg ? `[${msg}]` : ''}`.trim();
}

export async function pathExists(token: string, path: string): Promise<boolean> {
  const r = await gh(token, path);
  if (r.status === 401 || r.status === 403) throw new WriterError('auth', await ghWhy(r, '확인'));
  return r.ok;
}

export async function putFile(token: string, path: string, base64: string, message: string): Promise<void> {
  const r = await gh(token, path, { method: 'PUT', body: JSON.stringify({ message, content: base64, branch: 'main' }) });
  if (r.status === 401 || r.status === 403 || r.status === 404) throw new WriterError('auth', await ghWhy(r, '저장'));
  if (!r.ok) throw new WriterError('bad', await ghWhy(r, '저장'));
}

export function utf8ToBase64(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
