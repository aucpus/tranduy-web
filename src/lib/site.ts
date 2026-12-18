import data from '../../content/site.json';
import { getCollection } from 'astro:content';

export const site: any = data;
export const isExternal = (u?: string | null) => /^(https?:|mailto:)/.test(u || '');
export const fmtDate = (d?: Date) =>
  d ? d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
const byDate = (a: any, b: any) => (b.data.date?.valueOf() || 0) - (a.data.date?.valueOf() || 0);

export const getWork = async () => (await getCollection('work', (e) => !e.data.draft)).sort(byDate);
export const getProducts = async () => (await getCollection('products', (e) => !e.data.draft)).sort(byDate);
export const getPosts = async () => (await getCollection('blog', (e) => !e.data.draft)).sort(byDate);
