import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getSeoForView, SITE_ORIGIN } from '../src/shared/seo.ts';

const ROOT = process.cwd();

test('SEO & GEO: index.html has valid canonical, GEO tags, and Schema.org JSON-LD graph', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(html, /<link rel="canonical" href="https:\/\/psbysrj01\.vercel\.app\/"/);
  assert.match(html, /<meta name="geo\.region" content="IN-TG"/);
  assert.match(html, /<meta name="geo\.placename" content="Hyderabad"/);
  assert.match(html, /<link rel="alternate" type="text\/plain" href="https:\/\/psbysrj01\.vercel\.app\/llms\.txt"/);

  const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(jsonLdMatch, 'index.html must include application/ld+json script');

  const parsed = JSON.parse(jsonLdMatch[1]);
  assert.equal(parsed['@context'], 'https://schema.org');
  assert.ok(Array.isArray(parsed['@graph']) && parsed['@graph'].length >= 4);

  const types = parsed['@graph'].flatMap((node: any) =>
    Array.isArray(node['@type']) ? node['@type'] : [node['@type']]
  );
  assert.ok(types.includes('Organization'));
  assert.ok(types.includes('RealEstateAgent'));
  assert.ok(types.includes('Person'));
  assert.ok(types.includes('WebSite'));
  assert.ok(types.includes('FAQPage'));
});

test('SEO: robots.txt permits search & AI crawlers and blocks private consoles', () => {
  const robots = fs.readFileSync(path.join(ROOT, 'public', 'robots.txt'), 'utf8');
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Disallow: \/api\//);
  assert.match(robots, /Disallow: \/admin/);
  assert.match(robots, /User-agent: OAI-SearchBot/);
  assert.match(robots, /User-agent: PerplexityBot/);
  assert.match(robots, /User-agent: Google-Extended/);
  assert.match(robots, /Sitemap: https:\/\/psbysrj01\.vercel\.app\/sitemap\.xml/);
});

test('SEO: sitemap.xml is valid XML with canonical production URLs', () => {
  const xml = fs.readFileSync(path.join(ROOT, 'public', 'sitemap.xml'), 'utf8');
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<\/urlset>\s*$/);

  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  assert.ok(locs.length >= 12, 'sitemap must list key public routes');
  for (const loc of locs) {
    assert.ok(loc.startsWith(SITE_ORIGIN), `Unexpected origin in sitemap loc: ${loc}`);
  }
  assert.ok(!locs.some(l => l.includes('/admin') || l.includes('/dashboard')));
});

test('GEO: llms.txt and llms-full.txt provide structured Hyderabad real estate context', () => {
  const llms = fs.readFileSync(path.join(ROOT, 'public', 'llms.txt'), 'utf8');
  const llmsFull = fs.readFileSync(path.join(ROOT, 'public', 'llms-full.txt'), 'utf8');

  assert.match(llms, /Property Studio by Swamy Reddy Javidi/);
  assert.match(llms, /llms-full\.txt/);
  assert.match(llmsFull, /Neopolis & Kokapet/);
  assert.match(llmsFull, /Financial District/);
  assert.match(llmsFull, /Tellapur & Kollur/);
  assert.match(llmsFull, /Gachibowli & Kondapur/);
  assert.match(llmsFull, /TG-RERA/);
});

test('Dynamic SEO: getSeoForView sets index for public routes and noindex for private/404 routes', () => {
  const home = getSeoForView('HOME', '/');
  assert.match(home.robots, /^index, follow/);
  assert.equal(home.canonicalPath, '/');

  const insights = getSeoForView('MARKET_INSIGHTS', '/insights');
  assert.equal(insights.robots, 'index, follow');
  assert.equal(insights.canonicalPath, '/insights');

  const admin = getSeoForView('ADMIN', '/admin');
  assert.equal(admin.robots, 'noindex, nofollow');

  const notFound = getSeoForView('NOT_FOUND', '/missing', true);
  assert.equal(notFound.robots, 'noindex, nofollow');
});
