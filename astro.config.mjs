import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import csp from './integrations/csp.mjs';

export default defineConfig({
  site: 'https://kang-minseokk.github.io',
  // 주소를 바꾼 글: 옛 주소로 들어와도 새 주소로 이동한다
  redirects: {
    '/posts/sample-text-that-refuses-to-be-sample': '/posts/sample/',
    '/posts/daily-morning-study-mission': '/posts/morning-mission/',
  },
  // 비밀 공간(/private/)은 사이트맵에 넣지 않는다
  integrations: [sitemap({ filter: (page) => !page.includes('/private') && !page.includes('/write') }), csp()],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },
});
