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
});
