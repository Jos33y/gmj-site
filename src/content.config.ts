// Blog posts. Every post comes from something real that happened on the mountain (gmj/blog-plan.md).
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    dek: z.string(), // one or two sentences under the title, also the meta description
    date: z.coerce.date(),
    kind: z.enum(['story', 'visitor-guide', 'service-notes', 'new-month', 'testimonies']),
    source: z.string(), // what real thing the post comes from
    draft: z.boolean().default(false),
    photo: z.string().optional(), // a key of src/content/photos.ts; the post's picture on the blog and at its top
    related: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
  }),
});

export const collections = { posts };
