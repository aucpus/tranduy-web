# tranduy-web

Portfolio + Products + Blog của Tran Duy – https://tranduy.id.vn

- Xây bằng [Astro](https://astro.build): mỗi trang được dựng sẵn thành HTML (Google đọc được).
- Nội dung nằm trong `content/` và sửa qua trang quản trị `/admin` (Sveltia CMS):
  - `content/site.json` – thông tin chung, menu, trang Information
  - `content/work/*.md` – dự án → `/work/<tên>/`
  - `content/products/*.md` – sản phẩm → `/products/<tên>/`
  - `content/blog/*.md` – bài viết → `/blog/<tên>/`
- Ảnh tải lên nằm trong `public/images/uploads/`.
- Tự sinh: `sitemap-index.xml`, `robots.txt`, `rss.xml`.

## Chạy thử trên máy

```
npm install
npm run dev      # http://localhost:4321
npm run build    # ra thư mục dist/
```

## Hosting

Build command: `npm run build` · Output: `dist` · Node 22.
