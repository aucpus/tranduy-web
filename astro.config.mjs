// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import site from './content/site.json' with { type: 'json' };

export default defineConfig({
  site: 'https://tranduy.id.vn',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      customPages: ['https://tranduy.id.vn/product-design/'],
      // Khi Portfolio đang "chưa sẵn sàng" thì không đưa trang dự án lên Google
      filter: (page) => !(site.portfolio_coming_soon && page.includes('/work/')),
    }),
  ],
});
