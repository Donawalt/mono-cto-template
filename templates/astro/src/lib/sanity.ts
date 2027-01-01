import { createClient } from '@sanity/client';
import { z } from 'zod';
import { sanityPostSchema, type SanityPost } from '@myapp/types/sanity';
import { SANITY_API_TOKEN, SANITY_API_VERSION, SANITY_DATASET, SANITY_PROJECT_ID } from 'astro:env/server';

export const sanityClient = SANITY_PROJECT_ID
  ? createClient({
      projectId: SANITY_PROJECT_ID,
      dataset: SANITY_DATASET ?? 'production',
      apiVersion: SANITY_API_VERSION ?? '2024-01-01',
      useCdn: false,
      perspective: 'published',
      token: SANITY_API_TOKEN || undefined,
    })
  : null;

const postsQuery = `*[_type == "post"] | order(publishedAt desc) {
  _id,
  _type,
  _createdAt,
  _updatedAt,
  title,
  slug,
  publishedAt,
  excerpt,
  "author": author->name,
  "categories": categories[]->title
}`;

export async function fetchSanityPosts(): Promise<SanityPost[]> {
  if (!sanityClient) return [];
  const rows: unknown = await sanityClient.fetch(postsQuery);
  return z.array(sanityPostSchema).parse(rows);
}
