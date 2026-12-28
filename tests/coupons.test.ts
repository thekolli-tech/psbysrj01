import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { applySqliteAdditiveSchema } from '../src/server/platformSchema.ts';
import {
  COUPON_REWARD_INR,
  INITIAL_COUPON_BATCH_SIZE,
  assignCouponToEligibleUserSqlite,
  generateSecureCouponCode,
  generateUniqueCouponBatch,
  isCouponEligibleRole,
  redeemCouponSqlite,
  seedInitialCouponBatchSqlite,
} from '../src/server/coupons.ts';

function setupCouponTestDb(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      wallet_balance REAL DEFAULT 0,
      promotional_wallet_balance REAL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS otps (id TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS audit_logs (id TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS communities (id TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS community_posts (id TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS media_items (id TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS community_comments (id TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS buyer_leads (id TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS system_metadata (key TEXT PRIMARY KEY, value TEXT, updated_at TEXT);
  `);
  applySqliteAdditiveSchema(db);
  return db;
}

test('isCouponEligibleRole includes all 13 eligible professional roles and excludes PROPERTY_SEEKER', () => {
  const eligible = [
    'RERA_AGENT',
    'RERA_CONSULTANCY',
    'NON_RERA_BROKER',
    'SALES_PROFESSIONAL',
    'RESELLER',
    'TRADER_INVESTOR',
    'LANDOWNER',
    'DEVELOPER',
    'VENDOR',
    'ARCHITECT_ENGINEER',
    'INTERIOR_DESIGNER',
    'INFLUENCER',
    'DIGITAL_MARKETER',
  ];
  for (const r of eligible) {
    assert.equal(isCouponEligibleRole(r), true, `${r} should be eligible`);
  }
  assert.equal(isCouponEligibleRole('PROPERTY_SEEKER'), false);
  assert.equal(isCouponEligibleRole('SUPER_ADMIN'), false);
  assert.equal(isCouponEligibleRole(''), false);
});

test('generateSecureCouponCode produces PS-XXXXXXXX format with unambiguous uppercase alphanumeric chars', () => {
  for (let i = 0; i < 50; i++) {
    const code = generateSecureCouponCode();
    assert.match(code, /^PS-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
  }
});

test('generateUniqueCouponBatch creates 1,000 unique ₹2,000 AVAILABLE coupons', () => {
  const batch = generateUniqueCouponBatch();
  assert.equal(batch.length, INITIAL_COUPON_BATCH_SIZE);
  const uniqueCodes = new Set(batch.map((c) => c.code));
  const uniqueIds = new Set(batch.map((c) => c.id));
  assert.equal(uniqueCodes.size, 1000);
  assert.equal(uniqueIds.size, 1000);
  assert.ok(batch.every((c) => c.rewardAmount === COUPON_REWARD_INR && c.status === 'AVAILABLE'));
});

test('coupon lifecycle: seed 1,000, assign to eligible user, exclude Property Seeker, redeem atomically, block self/duplicate redemption', () => {
  const db = setupCouponTestDb();
  const first = seedInitialCouponBatchSqlite(db);
  assert.equal(first.inserted, 1000);
  assert.equal(first.summary.available, 1000);

  // Idempotent re-seed
  const second = seedInitialCouponBatchSqlite(db);
  assert.equal(second.inserted, 0);
  assert.equal(second.skipped, true);

  // Insert test users
  db.prepare('INSERT INTO users (id, role, wallet_balance, promotional_wallet_balance) VALUES (?, ?, 0, 0)').run('u_issuer', 'RERA_AGENT');
  db.prepare('INSERT INTO users (id, role, wallet_balance, promotional_wallet_balance) VALUES (?, ?, 0, 0)').run('u_redeemer', 'DEVELOPER');
  db.prepare('INSERT INTO users (id, role, wallet_balance, promotional_wallet_balance) VALUES (?, ?, 0, 0)').run('u_other', 'ARCHITECT_ENGINEER');
  db.prepare('INSERT INTO users (id, role, wallet_balance, promotional_wallet_balance) VALUES (?, ?, 0, 0)').run('u_seeker', 'PROPERTY_SEEKER');

  // Property Seeker gets no coupon
  assert.equal(assignCouponToEligibleUserSqlite(db, 'u_seeker', 'PROPERTY_SEEKER'), null);

  // Eligible user gets 1 assigned coupon
  const assignedIssuer = assignCouponToEligibleUserSqlite(db, 'u_issuer', 'RERA_AGENT');
  assert.ok(assignedIssuer);
  assert.equal(assignedIssuer.status, 'ASSIGNED');
  assert.equal(assignedIssuer.rewardAmount, 2000);

  // Idempotent assignment returns same coupon
  const assignedAgain = assignCouponToEligibleUserSqlite(db, 'u_issuer', 'RERA_AGENT');
  assert.equal(assignedAgain?.code, assignedIssuer.code);

  // Assign one to u_redeemer too
  const assignedRedeemer = assignCouponToEligibleUserSqlite(db, 'u_redeemer', 'DEVELOPER');
  assert.ok(assignedRedeemer);

  // Self-redemption blocked
  assert.throws(
    () => redeemCouponSqlite(db, 'u_issuer', 'RERA_AGENT', assignedIssuer.code),
    /own assigned coupon/i
  );

  // Property Seeker redemption blocked
  assert.throws(
    () => redeemCouponSqlite(db, 'u_seeker', 'PROPERTY_SEEKER', assignedIssuer.code),
    /not eligible/i
  );

  // Eligible peer redeems u_issuer's coupon
  const redeemRes = redeemCouponSqlite(db, 'u_redeemer', 'DEVELOPER', assignedIssuer.code);
  assert.equal(redeemRes.success, true);
  assert.equal(redeemRes.rewardAmount, 2000);
  assert.equal(redeemRes.promotionalWalletBalance, 2000);
  assert.match(redeemRes.walletTxRef, /^promo_cpn_/);

  // Real-money wallet_balance untouched; issuer gets no reward
  const issuerRow = db.prepare('SELECT wallet_balance, promotional_wallet_balance FROM users WHERE id = ?').get('u_issuer') as any;
  const redeemerRow = db.prepare('SELECT wallet_balance, promotional_wallet_balance FROM users WHERE id = ?').get('u_redeemer') as any;
  assert.equal(Number(issuerRow.wallet_balance), 0);
  assert.equal(Number(issuerRow.promotional_wallet_balance), 0);
  assert.equal(Number(redeemerRow.wallet_balance), 0);
  assert.equal(Number(redeemerRow.promotional_wallet_balance), 2000);

  // Second user cannot redeem already-redeemed coupon
  assert.throws(
    () => redeemCouponSqlite(db, 'u_other', 'ARCHITECT_ENGINEER', assignedIssuer.code),
    /already been redeemed/i
  );

  // Redeemer cannot redeem a second coupon
  const thirdCoupon = assignCouponToEligibleUserSqlite(db, 'u_other', 'ARCHITECT_ENGINEER');
  assert.ok(thirdCoupon);
  assert.throws(
    () => redeemCouponSqlite(db, 'u_redeemer', 'DEVELOPER', thirdCoupon.code),
    /only one promotional coupon/i
  );

  // Verify ledger entry
  const ledgerRow = db.prepare('SELECT entry_type, amount, reference_type FROM wallet_ledger WHERE id = ?').get(redeemRes.walletTxRef) as any;
  assert.equal(ledgerRow.entry_type, 'PROMOTIONAL_COUPON_CREDIT');
  assert.equal(Number(ledgerRow.amount), 2000);
  assert.equal(ledgerRow.reference_type, 'PROMOTIONAL_COUPON');
});
