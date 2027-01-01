// 빌드가 끝난 HTML마다 콘텐츠 보안 정책(CSP)을 넣는다.
// 우리가 빌드한 스크립트만 실행된다: 파일은 'self', 인라인은 내용의 해시로 허용한다.
// GitHub Pages는 응답 헤더를 바꿀 수 없어서 <meta>로 넣는다(frame-ancestors는 <meta>에서 동작하지 않는다).
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const STATS = 'https://minseokblog.goatcounter.com';
const FONT_CDN = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/';
// 밖으로 통신할 수 있는 곳. 화면마다 꼭 필요한 곳만 연다.
const CONNECT = {
  'write/index.html': ['https://api.anthropic.com/v1/messages', 'https://api.github.com/repos/Kang-Minseokk/Kang-Minseokk.github.io/'],
  'private/index.html': [`${STATS}/api/`],
};

export function policyFor(page, html) {
  const hashes = new Set();
  for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=/.test(attrs) || /application\/ld\+json/.test(attrs) || !code) continue;
    hashes.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  }
  const connect = CONNECT[page] ?? [`${STATS}/count`];
  const img = CONNECT[page] ? [] : [`${STATS}/count`];
  return [
    "default-src 'none'",
    ["script-src 'self'", ...hashes].join(' '),
    `style-src 'self' 'unsafe-inline' ${FONT_CDN}`,
    `font-src 'self' data: ${FONT_CDN}`,
    ["img-src 'self' data:", ...img].join(' '),
    ["connect-src 'self'", ...connect].join(' '),
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}

export default function csp() {
  return {
    name: 'csp',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        let n = 0;
        for (const f of await readdir(root, { recursive: true })) {
          if (!f.endsWith('.html')) continue;
          const file = join(root, f);
          const html = await readFile(file, 'utf8');
          const meta = `<meta http-equiv="content-security-policy" content="${policyFor(relative(root, file).split(sep).join('/'), html)}">`;
          // 문자 집합 선언 바로 뒤(첫 스크립트보다 앞). 이동용 페이지에는 charset이 없으므로 <title> 앞에 넣는다.
          const out = html.replace(/<meta charset="utf-8"\s*\/?>|(?=<title>)/i, (m) => m + meta);
          const at = out.indexOf(meta), first = out.search(/<script\b/i);
          if (at < 0 || (first >= 0 && first < at)) throw new Error(`CSP를 넣지 못했습니다: ${f}`);
          await writeFile(file, out);
          n++;
        }
        logger.info(`${n}개 페이지에 CSP를 넣었습니다.`);
      },
    },
  };
}
