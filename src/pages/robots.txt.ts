export function GET() {
  return new Response(
    ['User-agent: *', 'Disallow: /admin/', '', 'Sitemap: https://tranduy.id.vn/sitemap-index.xml', ''].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
