import { SITE_NAME, absUrl } from '../config';

export interface Crumb {
  name: string;
  href: string;
}

export function breadcrumbLd(items: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absUrl(c.href),
    })),
  };
}

export function faqLd(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

export function webAppLd(opts: { name: string; path: string; description: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: opts.name,
    url: absUrl(opts.path),
    description: opts.description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (web browser)',
    browserRequirements: 'Requires JavaScript',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: absUrl('/') },
  };
}

export function websiteLd() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      // The domain is gotextdiff.com; these tell Google both names belong to this site.
      alternateName: ['GoTextDiff', 'gotextdiff.com'],
      url: absUrl('/'),
      '@id': absUrl('/#website'),
      description: 'Free online text tools: compare text and code, check capital and small letters, and count characters.',
      inLanguage: 'en',
      publisher: { '@id': absUrl('/#organization') },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': absUrl('/#organization'),
      name: SITE_NAME,
      description: 'TextDiff is a free online tool site for comparing text and code, checking capital and small letters, and counting characters. Everything runs in the browser.',
      contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', url: absUrl('/contact') },
      alternateName: ['GoTextDiff', 'gotextdiff.com'],
      url: absUrl('/'),
      logo: absUrl('/icon-512.png'),
    },
  ];
}
