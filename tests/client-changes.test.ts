import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { parseBudgetCrores } from '../src/shared/requirementReview.ts';
import {
  DEFAULT_REVIEW_ENTITIES,
  BRAND_FOUNDATION_ENTRIES,
  matchesSearchQuery
} from '../src/shared/searchCatalog.ts';
import {
  HYDERABAD_REAL_ESTATE_COMPANIES,
  HYDERABAD_REAL_ESTATE_PROJECTS
} from '../src/shared/hyderabadRealEstateDb.ts';

test('Budget field accepts positive numeric values in crores only', () => {
  assert.deepEqual(parseBudgetCrores('1.5'), { value: '₹1.5 Cr', numeric: 1.5 });
  assert.deepEqual(parseBudgetCrores(2.25), { value: '₹2.25 Cr', numeric: 2.25 });
  assert.deepEqual(parseBudgetCrores('10'), { value: '₹10 Cr', numeric: 10 });

  for (const invalid of ['', ' ', '1 Cr', '₹2.5 Cr', 'abc', '-1.5', '0', '-0.5', '1.234', '1e5']) {
    const res = parseBudgetCrores(invalid);
    assert.ok('error' in res, `Expected error for invalid budget "${invalid}"`);
  }
});

test('Search catalog matches Aparna Zenon and Sadguna Properties (exact & partial, case-insensitive)', () => {
  const aparnaExact = DEFAULT_REVIEW_ENTITIES.filter(e => matchesSearchQuery('Aparna Zenon', e.title, e.category));
  assert.ok(aparnaExact.some(e => e.title.includes('Aparna Zenon')));

  const aparnaPartial = DEFAULT_REVIEW_ENTITIES.filter(e => matchesSearchQuery('zenon', e.title, e.category));
  assert.ok(aparnaPartial.some(e => e.title.includes('Aparna Zenon')));

  const sadgunaExact = BRAND_FOUNDATION_ENTRIES.filter(e =>
    matchesSearchQuery('Sadguna Properties', e.title, e.subtitle, e.keywords)
  );
  assert.ok(sadgunaExact.some(e => e.title.includes('Sadguna Properties')));

  const sadgunaPartial = BRAND_FOUNDATION_ENTRIES.filter(e =>
    matchesSearchQuery('sadguna', e.title, e.subtitle, e.keywords)
  );
  assert.ok(sadgunaPartial.some(e => e.title.includes('Sadguna Properties')));

  const noMatch = BRAND_FOUNDATION_ENTRIES.filter(e =>
    matchesSearchQuery('Nonexistent XYZ Project 999', e.title, e.subtitle, e.keywords)
  );
  assert.equal(noMatch.length, 0);
});

test('Hyderabad real estate companies and projects database supports company & project search', () => {
  assert.ok(HYDERABAD_REAL_ESTATE_COMPANIES.length >= 40);
  assert.ok(HYDERABAD_REAL_ESTATE_PROJECTS.length >= 90);

  const myHome = HYDERABAD_REAL_ESTATE_COMPANIES.find(c =>
    matchesSearchQuery('My Home', c.name, c.shortName, c.overview)
  );
  assert.ok(myHome, 'Expected My Home Group to match');
  assert.ok(myHome.projects.some(p => p.name === 'My Home Bhooja'));

  const rajapushpa = HYDERABAD_REAL_ESTATE_COMPANIES.find(c =>
    matchesSearchQuery('rajapushpa', c.name, c.shortName)
  );
  assert.ok(rajapushpa, 'Expected Rajapushpa Properties to match case-insensitively');
  assert.ok(rajapushpa.projects.some(p => p.name === 'Rajapushpa Provincia'));

  const zenonProj = HYDERABAD_REAL_ESTATE_PROJECTS.find(p =>
    matchesSearchQuery('aparna zenon', p.name, p.developerName, p.corridor)
  );
  assert.ok(zenonProj, 'Expected Aparna Zenon project to match');
  assert.equal(zenonProj.developerName, 'Aparna Constructions & Estates');
});

test('End-to-end HTTP verification: search, numeric budget, concurrent voting, and follow persistence', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'ps-client-verify-'));
  process.env.NODE_ENV = 'test';
  process.env.DB_ENGINE = 'sqlite';
  process.env.SESSION_SECRET = 'client-verify-secret-key-at-least-32-chars';
  process.env.SQLITE_PATH = join(dir, 'client-verify.sqlite');
  delete process.env.DATABASE_URL;

  const { initDatabase, createUser } = await import('../src/server/db.ts');
  await initDatabase();

  const password = 'VerifyPass123!';
  const seeker = await createUser({
    name: 'Verify Seeker',
    email: 'verify.seeker@example.com',
    phone: '+919000077711',
    role: 'PROPERTY_SEEKER',
    password,
    isVerified: true
  });
  const peer = await createUser({
    name: 'Verify Peer',
    email: 'verify.peer@example.com',
    phone: '+919000077722',
    role: 'PROPERTY_SEEKER',
    password,
    isVerified: true
  });
  const admin = await createUser({
    name: 'Verify Admin',
    email: 'verify.admin@example.com',
    role: 'SUPER_ADMIN',
    password,
    isVerified: true
  });

  const { app } = await import('../server.ts');
  const server = app.listen(0);
  await once(server, 'listening');
  t.after(async () => {
    await new Promise<void>(resolve => (server as Server).close(() => resolve()));
    try { rmSync(dir, { recursive: true, force: true }); } catch {}
  });

  const port = (server.address() as AddressInfo).port;
  const base = `http://127.0.0.1:${port}`;

  async function api(method: string, path: string, body?: unknown, cookie?: string) {
    const response = await fetch(`${base}${path}`, {
      method,
      headers: {
        'content-type': 'application/json',
        ...(cookie ? { cookie } : {})
      },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const text = await response.text();
    let json: any = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = { raw: text };
    }
    const session = response.headers
      .getSetCookie?.()
      .map(value => value.split(';')[0])
      .find(value => value.startsWith('ps_session='));
    return { status: response.status, json, cookie: session || cookie || '' };
  }

  async function login(email: string) {
    const res = await api('POST', '/api/auth/login', { email, password });
    assert.equal(res.status, 200, JSON.stringify(res.json));
    return res.cookie;
  }

  const seekerCookie = await login(seeker.email);
  const peerCookie = await login(peer.email);
  const adminCookie = await login(admin.email);

  // 1. Search API verification
  const aparnaRes = await api('GET', '/api/search?q=Aparna%20Zenon');
  assert.equal(aparnaRes.status, 200);
  assert.ok(aparnaRes.json.hyderabadProjects.some((p: any) => p.name === 'Aparna Zenon'));

  const sadgunaRes = await api('GET', '/api/search?q=sadguna%20properties');
  assert.equal(sadgunaRes.status, 200);
  assert.ok(sadgunaRes.json.companies.some((c: any) => c.name.includes('Sadguna Properties')));

  const catalogRes = await api('GET', '/api/hyderabad-real-estate');
  assert.equal(catalogRes.status, 200);
  assert.ok(catalogRes.json.totalCompanies >= 18);
  assert.ok(catalogRes.json.totalProjects >= 30);

  // 2. Budget validation (frontend + backend contract)
  for (const badBudget of ['1 Cr', '-2.5', '0', '₹1.5 Cr', 'abc']) {
    const badReq = await api('POST', '/api/requirements', {
      propertyType: 'Villa',
      location: 'Kokapet',
      budget: badBudget
    }, seekerCookie);
    assert.equal(badReq.status, 400, `Expected 400 for budget "${badBudget}"`);
  }
  const goodReq = await api('POST', '/api/requirements', {
    propertyType: 'Villa',
    location: 'Kokapet',
    budget: '2.25',
    details: '4 BHK Villa'
  }, seekerCookie);
  assert.equal(goodReq.status, 201);
  assert.equal(goodReq.json.requirement.budget, '₹2.25 Cr');

  // 3. Voting, duplicate prevention, concurrent voting, and persistence
  const postRes = await api('POST', '/api/community/posts', {
    title: 'Kokapet Neopolis Phase 2 Audit',
    content: 'Reviewing HMDA infrastructure progress.',
    topic: 'Legal & RERA'
  }, seekerCookie);
  assert.equal(postRes.status, 200);
  const postId = postRes.json.post.id;
  await api('PATCH', `/api/admin/posts/${postId}/moderation`, { status: 'APPROVED' }, adminCookie);

  // Upvote -> Downvote -> Concurrent Voting
  const v1 = await api('POST', `/api/community/posts/${postId}/vote`, { vote: 1 }, seekerCookie);
  assert.equal(v1.status, 200);
  assert.equal(v1.json.agreeCount, 1);
  assert.equal(v1.json.userVote, 1);

  const v2 = await api('POST', `/api/community/posts/${postId}/vote`, { vote: -1 }, seekerCookie);
  assert.equal(v2.status, 200);
  assert.equal(v2.json.agreeCount, 0);
  assert.equal(v2.json.disagreeCount, 1);
  assert.equal(v2.json.userVote, -1);

  // Concurrent votes from seeker (toggling back to 1) & peer (1)
  await Promise.all([
    api('POST', `/api/community/posts/${postId}/vote`, { vote: 1 }, seekerCookie),
    api('POST', `/api/community/posts/${postId}/vote`, { vote: 1 }, peerCookie)
  ]);

  const reloaded = await api('GET', `/api/community/posts/${postId}`, undefined, seekerCookie);
  assert.equal(reloaded.status, 200);
  assert.equal(reloaded.json.post.agreeCount, 2);
  assert.equal(reloaded.json.post.disagreeCount, 0);
  assert.equal(reloaded.json.post.userVote, 1);

  // 4. Follow / unfollow discussion & user persistence
  const f1 = await api('POST', `/api/community/posts/${postId}/follow`, undefined, peerCookie);
  assert.equal(f1.status, 200);
  assert.equal(f1.json.following, true);

  const f2 = await api('POST', `/api/community/posts/${postId}/follow`, undefined, peerCookie);
  assert.equal(f2.status, 200);
  assert.equal(f2.json.following, false);

  const uFollow1 = await api('POST', `/api/users/${seeker.id}/follow`, undefined, peerCookie);
  assert.equal(uFollow1.status, 200);
  assert.equal(uFollow1.json.following, true);

  const uFollow2 = await api('POST', `/api/users/${seeker.id}/follow`, undefined, peerCookie);
  assert.equal(uFollow2.status, 200);
  assert.equal(uFollow2.json.following, false);

  // 5. Inbuilt Hyderabad review entities (no "Project not found." 404)
  for (const entityId of ['entity_proj_aparna_zenon', 'entity_stakeholder_swamy_reddy', 'entity_loc_kokapet_neopolis', 'proj-myhome-sayuk']) {
    const revGet = await api('GET', `/api/reviews?entityType=LISTING&entityId=${entityId}`);
    assert.equal(revGet.status, 200, `Expected 200 for inbuilt entity ${entityId}, got ${revGet.status}`);
  }
});
