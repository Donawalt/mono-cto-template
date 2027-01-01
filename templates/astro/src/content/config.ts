import { defineCollection, z } from 'astro:content';

const posts = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(1).max(200),
    description: z.string().max(500).optional(),
    publishedAt: z.string().datetime(),
  }),
});

export const collections = { posts };
