import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(), // the on-page H1
    seoTitle: z.string(), // <title> tag
    description: z.string(), // meta description
    primaryKeyword: z.string(),
    excerpt: z.string(), // short text for blog cards
    publishedDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    image: z.string(), // featured image (SVG) path under /public
    imageAlt: z.string(),
    ogImage: z.string(), // PNG version for social sharing
    related: z.array(z.string()).default([]),
  }),
});

export const collections = { blog };
