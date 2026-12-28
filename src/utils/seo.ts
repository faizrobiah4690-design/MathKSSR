import { FAQ_ITEMS, SITE_URL, seoForRoute, type SeoLang } from '../data/seo';

function setMeta(selector: string, attr: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) { el = document.createElement('meta'); document.head.appendChild(el); }
  const [, key, val] = selector.match(/\[([^=]+)="([^"]+)"\]/) ?? [];
  if (key && val) el.setAttribute(key, val);
  el.setAttribute(attr, value);
}
function setLink(rel: string, hreflang: string | null, href: string) {
  const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) { el = document.createElement('link'); el.rel = rel; if (hreflang) el.hreflang = hreflang; document.head.appendChild(el); }
  el.href = href;
}
export function buildJsonLd(routePath: string, lang: SeoLang) {
  const seo = seoForRoute(routePath);
  const url = `${SITE_URL}${seo.path === '/' ? '/' : `${seo.path}/`}`;
  const inLanguage = lang === 'bm' ? 'ms-MY' : 'en';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: 'KiraCerdas KSSR', inLanguage: ['ms-MY', 'en'] },
      { '@type': 'WebApplication', '@id': `${SITE_URL}/#app`, url: `${SITE_URL}/`, name: 'KiraCerdas KSSR', applicationCategory: 'EducationalApplication', operatingSystem: 'Web browser', inLanguage: ['ms-MY', 'en'], isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'MYR' }, description: seo.description[lang] },
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: seo.title[lang], description: seo.description[lang], inLanguage, isPartOf: { '@id': `${SITE_URL}/#website` } },
      { '@type': 'FAQPage', '@id': `${SITE_URL}/#faq`, inLanguage, mainEntity: FAQ_ITEMS[lang].map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  };
}
export function applySeo(routePath: string, lang: SeoLang) {
  if (typeof document === 'undefined') return;
  const seo = seoForRoute(routePath);
  const path = seo.path === '/' ? '/' : `${seo.path}/`;
  const url = `${SITE_URL}${path}`;
  document.documentElement.lang = lang === 'bm' ? 'ms' : 'en';
  document.title = seo.title[lang];
  setMeta('meta[name="description"]', 'content', seo.description[lang]);
  setMeta('meta[name="robots"]', 'content', 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1');
  setLink('canonical', null, url);
  setLink('alternate', 'ms-MY', `${url}?lang=bm`);
  setLink('alternate', 'en', `${url}?lang=en`);
  setLink('alternate', 'x-default', url);
  setMeta('meta[property="og:title"]', 'content', seo.title[lang]);
  setMeta('meta[property="og:description"]', 'content', seo.description[lang]);
  setMeta('meta[property="og:url"]', 'content', url);
  setMeta('meta[property="og:locale"]', 'content', lang === 'bm' ? 'ms_MY' : 'en_US');
  setMeta('meta[property="og:locale:alternate"]', 'content', lang === 'bm' ? 'en_US' : 'ms_MY');
  setMeta('meta[name="twitter:title"]', 'content', seo.title[lang]);
  setMeta('meta[name="twitter:description"]', 'content', seo.description[lang]);
  let script = document.getElementById('kiracerdas-jsonld') as HTMLScriptElement | null;
  if (!script) { script = document.createElement('script'); script.id = 'kiracerdas-jsonld'; script.type = 'application/ld+json'; document.head.appendChild(script); }
  script.textContent = JSON.stringify(buildJsonLd(routePath, lang));
}
