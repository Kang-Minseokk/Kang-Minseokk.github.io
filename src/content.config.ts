import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORY_KEYS } from './categories';
import { TONES, COVERS, DIVIDERS, SIZES } from './lib/look';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    title_en: z.string().optional(),
    description: z.string(),
    description_en: z.string().optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    thumbnail: z.string().optional(), // 예: '/images/posts/my-post.jpg' (public/ 아래). 없으면 색 카드가 대신 나온다
    category: z.enum(CATEGORY_KEYS),
    tags: z.array(z.string()).default([]),
    // 글의 시각 디자인(모두 선택). 정해진 선택지 안에서만 고른다. 자세한 값은 src/lib/look.ts
    tone: z.enum(TONES).optional(),       // 색 분위기
    cover: z.enum(COVERS).optional(),     // 표지·카드의 도형
    divider: z.enum(DIVIDERS).optional(), // 본문 구분선 모양
    size: z.enum(SIZES).optional(),       // 본문 글자 크기
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
