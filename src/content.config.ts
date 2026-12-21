import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const img = z.object({ image: z.string() });

const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/work' }),
  schema: z.object({
    title: z.string(),
    services: z.array(z.string()).default([]),
    type: z.string().nullish(),
    users: z.string().nullish(),
    date: z.coerce.date().optional(),
    gallery: z.array(img).nullish().transform((g) => g ?? []),
    summary: z.string().nullish(),
    draft: z.boolean().default(false),
  }),
});

const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/products' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().nullish(),
    date: z.coerce.date().optional(),
    cover: z.string().nullish(),
    gallery: z.array(img).nullish().transform((g) => g ?? []),
    tags: z.array(z.string()).nullish().transform((t) => t ?? []),
    link: z.string().nullish(),
    link_label: z.string().nullish(),
    draft: z.boolean().default(false),
  }),
});

const ux = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/ux' }),
  schema: z.object({
    title: z.string(),
    description: z.string().nullish(),
    date: z.coerce.date(),
    cover: z.string().nullish(),
    tags: z.array(z.string()).nullish().transform((t) => t ?? []),
    draft: z.boolean().default(false),
  }),
});

export const collections = { work, products, ux };
