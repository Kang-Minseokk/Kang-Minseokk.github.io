import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  site: 'https://kang-minseokk.github.io',
  // 비밀 공간(/private/)은 사이트맵에 넣지 않는다
  integrations: [sitemap({ filter: (page) => !page.includes('/private') && !page.includes('/write') })],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },
});
