import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FAQ_ITEMS, ROUTE_SEO, seoForRoute } from '../src/data/seo';
import { buildJsonLd } from '../src/utils/seo';

describe('SEO/AEO metadata', () => {
  it('has BM and EN metadata for main routes', () => {
    expect(ROUTE_SEO.length).toBeGreaterThanOrEqual(10);
    for (const route of ROUTE_SEO) {
      expect(route.title.bm.length).toBeGreaterThan(10);
      expect(route.title.en.length).toBeGreaterThan(10);
      expect(route.description.bm.length).toBeGreaterThan(40);
      expect(route.description.en.length).toBeGreaterThan(40);
    }
  });
  it('builds chapter metadata and honest FAQ schema', () => {
    expect(seoForRoute('/chapter/y3-c2').title.bm).toContain('Tahun 3 Bab 2');
    const graph = buildJsonLd('/', 'bm')['@graph'] as Array<Record<string, unknown>>;
    const faq = graph.find((x) => x['@type'] === 'FAQPage')!;
    expect((faq.mainEntity as unknown[]).length).toBe(FAQ_ITEMS.bm.length);
    expect(JSON.stringify(faq)).toContain('Tidak ada aplikasi yang boleh menjamin gred tertentu');
    expect(JSON.stringify(graph)).toContain('EducationalApplication');
  });

  it('carries Google and Bing site-verification meta tags in the head source', () => {
    const index = readFileSync('index.html', 'utf8');
    expect(index).toContain(
      '<meta name="google-site-verification" content="fRCObYHWnikyfwVIKyzbir5kJhJMMuGqECk9sRSjwzM" />',
    );
    expect(index).toContain(
      '<meta name="msvalidate.01" content="02B5A3938A4685E3CF82E8509FC375CE" />',
    );
    // Route shells are copied from the built index.html, so the tags must
    // live in <head> before </head> to reach every shell and the homepage.
    expect(index.indexOf('google-site-verification')).toBeLessThan(index.indexOf('</head>'));
    expect(index.indexOf('msvalidate.01')).toBeLessThan(index.indexOf('</head>'));
  });

  it('ships a well-formed XML sitemap served as application/xml', () => {
    const sitemap = readFileSync('public/sitemap.xml', 'utf8');
    expect(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(sitemap).toContain(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    );
    expect(sitemap.trimEnd().endsWith('</urlset>')).toBe(true);
    // No unescaped ampersands anywhere in URLs or attributes.
    expect(sitemap).not.toMatch(/&(?!(amp|lt|gt|quot|apos);)/);
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBeGreaterThanOrEqual(60);
    expect(locs[0]).toBe('https://kiracerdas.pages.dev/');
    for (const loc of locs) {
      expect(loc.startsWith('https://kiracerdas.pages.dev/')).toBe(true);
    }
    expect(new Set(locs).size).toBe(locs.length);
    const headers = readFileSync('public/_headers', 'utf8');
    expect(headers).toMatch(/\/sitemap\.xml\s*\n\s+Content-Type: application\/xml; charset=utf-8/);
  });
});
