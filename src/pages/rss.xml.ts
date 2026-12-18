import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../lib/site';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: 'Blog – Tran Duy',
    description: 'Ghi chép của Tran Duy về graphic, motion và HMI/UX.',
    site: context.site!,
    items: posts.map((p) => ({
      title: p.data.title, description: p.data.description || '', pubDate: p.data.date, link: `/blog/${p.id}/`,
    })),
    customData: '<language>vi</language>',
  });
}
