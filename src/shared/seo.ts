import { useEffect } from 'react';
import type { ViewType } from '../types';

export const SITE_ORIGIN = 'https://psbysrj01.vercel.app';

export interface SeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  robots: string;
  breadcrumbName: string;
}

const PRIVATE_VIEWS = new Set<ViewType>([
  'ADMIN',
  'DEVELOPER',
  'PROPERTY_ADMIN',
  'DASHBOARD',
  'LEADS_MARKET'
]);

export function getSeoForView(
  view: ViewType,
  currentPath: string,
  isNotFound = false
): SeoConfig {
  if (isNotFound || view === 'NOT_FOUND') {
    return {
      title: 'Page Not Found | Property Studio Hyderabad',
      description: 'The requested Property Studio page could not be found.',
      canonicalPath: currentPath || '/',
      robots: 'noindex, nofollow',
      breadcrumbName: 'Not Found'
    };
  }

  if (PRIVATE_VIEWS.has(view)) {
    return {
      title: 'Workspace | Property Studio by Swamy Reddy Javidi',
      description: 'Authenticated Property Studio workspace and advisory console.',
      canonicalPath: currentPath || '/dashboard',
      robots: 'noindex, nofollow',
      breadcrumbName: 'Workspace'
    };
  }

  switch (view) {
    case 'PROPERTIES':
      return {
        title: 'Verified Hyderabad Developments & Projects | Property Studio',
        description:
          'Explore TG-RERA and HMDA verified residential projects across Neopolis, Kokapet, Financial District, Tellapur, and Gachibowli in Hyderabad.',
        canonicalPath: '/properties',
        robots: 'index, follow',
        breadcrumbName: 'Verified Developments'
      };
    case 'MARKET_INSIGHTS':
      return {
        title: 'Hyderabad Real Estate Market Trends & Q4 2027 Index | Property Studio',
        description:
          'Live Hyderabad micro-market pricing per sq.ft, YoY appreciation, occupancy rates, and 5-year yield analytics across West Hyderabad corridors.',
        canonicalPath: '/insights',
        robots: 'index, follow',
        breadcrumbName: 'Market Trends & Insights'
      };
    case 'COMMUNITY':
      return {
        title: 'Hyderabad Real Estate Community Q&A & Gated Circles | Property Studio',
        description:
          'Verified property Q&A, RERA due diligence discussions, and gated community circles for Hyderabad homebuyers and NRI investors.',
        canonicalPath: '/communities',
        robots: 'index, follow',
        breadcrumbName: 'Community Q&A'
      };
    case 'MEDIA':
      return {
        title: 'Real Estate Media, Podcasts & Walkthroughs | Property Studio',
        description:
          'Watch Hyderabad project walkthroughs, RERA legal briefings, and market insight podcasts from Property Studio.',
        canonicalPath: '/media',
        robots: 'index, follow',
        breadcrumbName: 'Media & Podcast'
      };
    case 'CONFERENCE':
      return {
        title: 'Live & Latest Real Estate Briefings | Property Studio',
        description:
          'Reserve seats for live TG-RERA audits, corridor briefings, and executive real estate sessions in Hyderabad.',
        canonicalPath: '/live',
        robots: 'index, follow',
        breadcrumbName: 'Live & Latest'
      };
    case 'REVIEWS':
      return {
        title: 'Verified Builder & Project Reviews | Property Studio Hyderabad',
        description:
          'Read moderated buyer and resident reviews across Hyderabad gated communities and residential developments.',
        canonicalPath: '/reviews',
        robots: 'index, follow',
        breadcrumbName: 'Reviews & Ratings'
      };
    case 'PROGRAMS':
      return {
        title: 'Real Estate Advisory & Masterclass Programs | Property Studio',
        description:
          'Structured Hyderabad real estate investment, RERA compliance, and advisory programs led by Swamy Reddy Javidi.',
        canonicalPath: '/programs',
        robots: 'index, follow',
        breadcrumbName: 'Programs'
      };
    case 'TESTIMONIALS':
      return {
        title: 'Client & Investor Testimonials | Property Studio',
        description:
          'Verified video and written stories from Hyderabad homebuyers, NRIs, and real estate professionals.',
        canonicalPath: '/testimonials',
        robots: 'index, follow',
        breadcrumbName: 'PS Testimonials'
      };
    case 'REQUIREMENT':
      return {
        title: 'Submit Anonymous Buyer Property Requirement | Property Studio',
        description:
          'Post a verified, privacy-protected Hyderabad property requirement for RERA-certified advisors.',
        canonicalPath: '/requirements',
        robots: 'index, follow',
        breadcrumbName: 'Property Requirement'
      };
    case 'ABOUT':
      return {
        title: 'About Property Studio | Integrated Real Estate Media & Community Proptech Platform',
        description:
          'Property Studio by Swamy Reddy Javidi — Integrated Real Estate Media and Community Proptech Platform with Visual Stories, Market Trends & Insights, and TG-RERA due diligence.',
        canonicalPath: '/about',
        robots: 'index, follow',
        breadcrumbName: 'About Us'
      };
    case 'CONTACT':
      return {
        title: 'Contact Property Studio Secretariat & Support Desk',
        description:
          'Reach the Property Studio secretariat for TG-RERA checks, project onboarding, and 1:1 advisory consultations.',
        canonicalPath: '/contact',
        robots: 'index, follow',
        breadcrumbName: 'Contact & Connect'
      };
    case 'PRIVACY':
      return {
        title: 'Privacy Policy | Property Studio',
        description: 'Property Studio data protection, buyer anonymity, and privacy policy.',
        canonicalPath: '/privacy',
        robots: 'index, follow',
        breadcrumbName: 'Privacy Policy'
      };
    case 'TERMS':
      return {
        title: 'Terms & Conditions | Property Studio',
        description: 'Property Studio platform terms of use and advisory disclosures.',
        canonicalPath: '/terms',
        robots: 'index, follow',
        breadcrumbName: 'Terms & Conditions'
      };
    case 'HOME':
    default:
      return {
        title: 'Property Studio — Integrated Real Estate Media & Community Proptech Platform',
        description:
          'Integrated Real Estate Media and Community Proptech Platform featuring Real Estate, Visual Stories, Market Trends & Insights, TG-RERA due diligence, and verified community Q&A.',
        canonicalPath: currentPath && currentPath !== '/' ? currentPath : '/',
        robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
        breadcrumbName: 'Home'
      };
  }
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(id: string, payload: Record<string, unknown>) {
  if (typeof document === 'undefined') return;
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement('script');
    el.id = id;
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(payload);
}

export function usePageSeo(view: ViewType, currentPath: string, isNotFound = false) {
  useEffect(() => {
    const seo = getSeoForView(view, currentPath, isNotFound);
    const canonicalUrl = `${SITE_ORIGIN}${seo.canonicalPath === '/' ? '/' : seo.canonicalPath}`;

    document.title = seo.title;
    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'robots', seo.robots);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', `${SITE_ORIGIN}/brand/og-share-thumbnail.png`);
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);
    upsertMeta('name', 'twitter:image', `${SITE_ORIGIN}/brand/og-share-thumbnail.png`);
    upsertCanonical(canonicalUrl);

    const itemListElement: Array<Record<string, unknown>> = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_ORIGIN}/`
      }
    ];
    if (seo.canonicalPath !== '/') {
      itemListElement.push({
        '@type': 'ListItem',
        position: 2,
        name: seo.breadcrumbName,
        item: canonicalUrl
      });
    }

    upsertJsonLd('ps-dynamic-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: seo.title,
      description: seo.description,
      url: canonicalUrl,
      inLanguage: 'en-IN',
      isPartOf: {
        '@id': `${SITE_ORIGIN}/#website`
      },
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement
      }
    });
  }, [view, currentPath, isNotFound]);
}
