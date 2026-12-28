import crypto from 'node:crypto';
import { getPostgresPool, queryPostgres } from './postgres.ts';
import { canonicalRole } from '../shared/policy.ts';

export const COUPON_REWARD_INR = 2000;
export const INITIAL_COUPON_BATCH_KEY = 'INITIAL_1000';
export const INITIAL_COUPON_BATCH_SIZE = 1000;
export const COUPON_STATUSES = ['AVAILABLE', 'ASSIGNED', 'REDEEMED'] as const;
export type CouponStatus = (typeof COUPON_STATUSES)[number];

const ELIGIBLE_COUPON_ROLES = new Set<string>([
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
  // Legacy canonical equivalents for Channel Partner / Real Estate Media
  'CHANNEL_PARTNER',
  'REAL_ESTATE_MEDIA',
]);

// Unambiguous uppercase alphanumeric alphabet (omits 0, O, 1, I)
const COUPON_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const COUPON_CODE_RANDOM_LENGTH = 8;
const ADVISORY_LOCK_KEY = 482910001;

export function isCouponEligibleRole(role: string | null | undefined): boolean {
  const raw = String(role || '').trim();
  if (!raw) return false;
  const canonical = canonicalRole(raw);
  if (canonical === 'PROPERTY_SEEKER') return false;
  return ELIGIBLE_COUPON_ROLES.has(raw) || ELIGIBLE_COUPON_ROLES.has(canonical);
}

export interface GeneratedCouponRecord {
  id: string;
  code: string;
  rewardAmount: number;
  status: CouponStatus;
  batchKey: string;
}

export interface CouponInventorySummary {
  total: number;
  available: number;
  assigned: number;
  redeemed: number;
  uniqueCodes: number;
  minRewardAmountInr: number;
  maxRewardAmountInr: number;
  totalPoolValueInr: number;
  assignedUsersCount: number;
  redeemedUsersCount: number;
  walletTxRefsCount: number;
}

export interface CouponSeedResult {
  inserted: number;
  skipped: boolean;
  reason?: string;
  summary: CouponInventorySummary;
}

export interface AssignedCouponInfo {
  id: string;
  code: string;
  rewardAmount: number;
  status: CouponStatus;
  assignedAt: string | null;
  redeemedAt: string | null;
}

export interface RedeemedCouponInfo {
  id: string;
  code: string;
  rewardAmount: number;
  redeemedAt: string | null;
  walletTxRef: string | null;
}

export interface UserCouponAccountSummary {
  couponEligible: boolean;
  promotionalWalletBalance: number;
  assignedCoupon: AssignedCouponInfo | null;
  redeemedCoupon: RedeemedCouponInfo | null;
}

export interface CouponRedeemResult {
  success: boolean;
  code: string;
  rewardAmount: number;
  promotionalWalletBalance: number;
  walletTxRef: string;
  issuerUserId: string | null;
  redeemedAt: string;
}

export class CouponOperationError extends Error {
  statusCode: number;
  code: string;
  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = 'CouponOperationError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function normalizeCouponCode(raw: string): string {
  return String(raw || '').trim().toUpperCase();
}

export function generateSecureCouponCode(): string {
  let suffix = '';
  for (let i = 0; i < COUPON_CODE_RANDOM_LENGTH; i++) {
    suffix += COUPON_ALPHABET[crypto.randomInt(0, COUPON_ALPHABET.length)];
  }
  return `PS-${suffix}`;
}

export function generateUniqueCouponBatch(
  count: number = INITIAL_COUPON_BATCH_SIZE,
  rewardAmount: number = COUPON_REWARD_INR,
  batchKey: string = INITIAL_COUPON_BATCH_KEY
): GeneratedCouponRecord[] {
  const seen = new Set<string>();
  const batch: GeneratedCouponRecord[] = [];
  while (batch.length < count) {
    const code = generateSecureCouponCode();
    if (seen.has(code)) continue;
    seen.add(code);
    batch.push({
      id: `cpn_${crypto.randomUUID()}`,
      code,
      rewardAmount,
      status: 'AVAILABLE',
      batchKey,
    });
  }
  return batch;
}

export async function getCouponInventorySummaryPostgres(): Promise<CouponInventorySummary> {
  const res = await queryPostgres<{
    total: number;
    available: number;
    assigned: number;
    redeemed: number;
    unique_codes: number;
    min_reward: number | null;
    max_reward: number | null;
    total_pool_value: number | null;
    assigned_users_count: number;
    redeemed_users_count: number;
    wallet_tx_refs_count: number;
  }>(`
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status = 'AVAILABLE')::int AS available,
      COUNT(*) FILTER (WHERE status = 'ASSIGNED')::int AS assigned,
      COUNT(*) FILTER (WHERE status = 'REDEEMED')::int AS redeemed,
      COUNT(DISTINCT code)::int AS unique_codes,
      COALESCE(MIN(reward_amount), 0)::int AS min_reward,
      COALESCE(MAX(reward_amount), 0)::int AS max_reward,
      COALESCE(SUM(reward_amount), 0)::bigint AS total_pool_value,
      COUNT(assigned_user_id)::int AS assigned_users_count,
      COUNT(redeemed_by_user_id)::int AS redeemed_users_count,
      COUNT(wallet_tx_ref)::int AS wallet_tx_refs_count
    FROM promotional_coupons
  `);

  const row = res.rows[0];
  return {
    total: Number(row?.total || 0),
    available: Number(row?.available || 0),
    assigned: Number(row?.assigned || 0),
    redeemed: Number(row?.redeemed || 0),
    uniqueCodes: Number(row?.unique_codes || 0),
    minRewardAmountInr: Number(row?.min_reward || 0),
    maxRewardAmountInr: Number(row?.max_reward || 0),
    totalPoolValueInr: Number(row?.total_pool_value || 0),
    assignedUsersCount: Number(row?.assigned_users_count || 0),
    redeemedUsersCount: Number(row?.redeemed_users_count || 0),
    walletTxRefsCount: Number(row?.wallet_tx_refs_count || 0),
  };
}

export async function seedInitialCouponBatchPostgres(): Promise<CouponSeedResult> {
  const pool = getPostgresPool();
  if (!pool) {
    throw new Error('PostgreSQL pool is unavailable. Ensure DATABASE_URL is configured.');
  }

  const client = await pool.connect();
  let inserted = 0;
  let skipped = false;
  let reason: string | undefined;

  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock($1)', [ADVISORY_LOCK_KEY]);

    const existingRes = await client.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM promotional_coupons WHERE batch_key = $1',
      [INITIAL_COUPON_BATCH_KEY]
    );
    const existingCount = Number(existingRes.rows[0]?.count || 0);

    if (existingCount > 0) {
      skipped = true;
      reason = `Batch "${INITIAL_COUPON_BATCH_KEY}" already seeded (${existingCount} coupons exist).`;
    } else {
      const batch = generateUniqueCouponBatch(
        INITIAL_COUPON_BATCH_SIZE,
        COUPON_REWARD_INR,
        INITIAL_COUPON_BATCH_KEY
      );

      const ids = batch.map((c) => c.id);
      const codes = batch.map((c) => c.code);
      const rewards = batch.map((c) => c.rewardAmount);
      const statuses = batch.map((c) => c.status);
      const batchKeys = batch.map((c) => c.batchKey);

      const insertRes = await client.query(
        `
        INSERT INTO promotional_coupons (
          id,
          code,
          reward_amount,
          status,
          batch_key,
          assigned_user_id,
          redeemed_by_user_id,
          created_at,
          assigned_at,
          redeemed_at,
          wallet_tx_ref
        )
        SELECT
          t.id,
          t.code,
          t.reward_amount,
          t.status,
          t.batch_key,
          NULL,
          NULL,
          NOW(),
          NULL,
          NULL,
          NULL
        FROM UNNEST($1::varchar[], $2::varchar[], $3::int[], $4::varchar[], $5::varchar[])
          AS t(id, code, reward_amount, status, batch_key)
        ON CONFLICT (code) DO NOTHING
        `,
        [ids, codes, rewards, statuses, batchKeys]
      );
      inserted = insertRes.rowCount || 0;
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  const summary = await getCouponInventorySummaryPostgres();
  return { inserted, skipped, reason, summary };
}

export async function assignCouponToEligibleUserPostgres(
  userId: string,
  role: string
): Promise<AssignedCouponInfo | null> {
  if (!isCouponEligibleRole(role)) return null;
  const pool = getPostgresPool();
  if (!pool) return null;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existing = await client.query<{
      id: string;
      code: string;
      reward_amount: number;
      status: CouponStatus;
      assigned_at: Date | string | null;
      redeemed_at: Date | string | null;
    }>(
      `SELECT id, code, reward_amount, status, assigned_at, redeemed_at
       FROM promotional_coupons
       WHERE assigned_user_id = $1
       ORDER BY assigned_at ASC NULLS LAST
       LIMIT 1`,
      [userId]
    );

    if (existing.rows.length > 0) {
      await client.query('COMMIT');
      const row = existing.rows[0];
      return {
        id: row.id,
        code: row.code,
        rewardAmount: Number(row.reward_amount),
        status: row.status,
        assignedAt: row.assigned_at ? new Date(row.assigned_at).toISOString() : null,
        redeemedAt: row.redeemed_at ? new Date(row.redeemed_at).toISOString() : null,
      };
    }

    const picked = await client.query<{ id: string }>(
      `SELECT id
       FROM promotional_coupons
       WHERE status = 'AVAILABLE'
       ORDER BY created_at ASC, id ASC
       LIMIT 1
       FOR UPDATE SKIP LOCKED`
    );

    if (picked.rows.length === 0) {
      await client.query('COMMIT');
      return null;
    }

    const updated = await client.query<{
      id: string;
      code: string;
      reward_amount: number;
      status: CouponStatus;
      assigned_at: Date | string;
      redeemed_at: Date | string | null;
    }>(
      `UPDATE promotional_coupons
       SET status = 'ASSIGNED',
           assigned_user_id = $1,
           assigned_at = NOW()
       WHERE id = $2 AND status = 'AVAILABLE'
       RETURNING id, code, reward_amount, status, assigned_at, redeemed_at`,
      [userId, picked.rows[0].id]
    );

    await client.query('COMMIT');
    if (updated.rows.length === 0) return null;
    const row = updated.rows[0];
    return {
      id: row.id,
      code: row.code,
      rewardAmount: Number(row.reward_amount),
      status: row.status,
      assignedAt: row.assigned_at ? new Date(row.assigned_at).toISOString() : null,
      redeemedAt: row.redeemed_at ? new Date(row.redeemed_at).toISOString() : null,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function getUserCouponSummaryPostgres(
  userId: string,
  role: string
): Promise<UserCouponAccountSummary> {
  const [userRes, assignedRes, redeemedRes] = await Promise.all([
    queryPostgres<{ promotional_wallet_balance: number }>(
      'SELECT COALESCE(promotional_wallet_balance, 0) AS promotional_wallet_balance FROM users WHERE id = $1',
      [userId]
    ),
    queryPostgres<{
      id: string;
      code: string;
      reward_amount: number;
      status: CouponStatus;
      assigned_at: Date | string | null;
      redeemed_at: Date | string | null;
    }>(
      `SELECT id, code, reward_amount, status, assigned_at, redeemed_at
       FROM promotional_coupons
       WHERE assigned_user_id = $1
       ORDER BY assigned_at DESC NULLS LAST
       LIMIT 1`,
      [userId]
    ),
    queryPostgres<{
      id: string;
      code: string;
      reward_amount: number;
      redeemed_at: Date | string | null;
      wallet_tx_ref: string | null;
    }>(
      `SELECT id, code, reward_amount, redeemed_at, wallet_tx_ref
       FROM promotional_coupons
       WHERE redeemed_by_user_id = $1
       LIMIT 1`,
      [userId]
    ),
  ]);

  const a = assignedRes.rows[0];
  const r = redeemedRes.rows[0];
  return {
    couponEligible: isCouponEligibleRole(role),
    promotionalWalletBalance: Number(userRes.rows[0]?.promotional_wallet_balance || 0),
    assignedCoupon: a
      ? {
          id: a.id,
          code: a.code,
          rewardAmount: Number(a.reward_amount),
          status: a.status,
          assignedAt: a.assigned_at ? new Date(a.assigned_at).toISOString() : null,
          redeemedAt: a.redeemed_at ? new Date(a.redeemed_at).toISOString() : null,
        }
      : null,
    redeemedCoupon: r
      ? {
          id: r.id,
          code: r.code,
          rewardAmount: Number(r.reward_amount),
          redeemedAt: r.redeemed_at ? new Date(r.redeemed_at).toISOString() : null,
          walletTxRef: r.wallet_tx_ref || null,
        }
      : null,
  };
}

export async function redeemCouponPostgres(
  redeemerUserId: string,
  redeemerRole: string,
  rawCode: string
): Promise<CouponRedeemResult> {
  if (!isCouponEligibleRole(redeemerRole)) {
    throw new CouponOperationError(
      403,
      'COUPON_ROLE_INELIGIBLE',
      'Property Seeker accounts are not eligible for promotional coupon redemption.'
    );
  }

  const code = normalizeCouponCode(rawCode);
  if (!/^PS-[A-Z0-9]{8}$/.test(code)) {
    throw new CouponOperationError(400, 'INVALID_COUPON_FORMAT', 'Please enter a valid coupon code (e.g. PS-XXXXXXXX).');
  }

  const pool = getPostgresPool();
  if (!pool) {
    throw new CouponOperationError(503, 'DATABASE_UNAVAILABLE', 'Database connection is unavailable.');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const userRes = await client.query<{
      id: string;
      role: string;
      promotional_wallet_balance: number;
    }>(
      `SELECT id, role, COALESCE(promotional_wallet_balance, 0) AS promotional_wallet_balance
       FROM users
       WHERE id = $1
       FOR UPDATE`,
      [redeemerUserId]
    );
    if (userRes.rows.length === 0) {
      throw new CouponOperationError(404, 'USER_NOT_FOUND', 'Account not found.');
    }
    if (!isCouponEligibleRole(userRes.rows[0].role)) {
      throw new CouponOperationError(
        403,
        'COUPON_ROLE_INELIGIBLE',
        'Your account role is not eligible for promotional coupon redemption.'
      );
    }

    const alreadyRedeemed = await client.query<{ id: string }>(
      'SELECT id FROM promotional_coupons WHERE redeemed_by_user_id = $1 LIMIT 1 FOR UPDATE',
      [redeemerUserId]
    );
    if (alreadyRedeemed.rows.length > 0) {
      throw new CouponOperationError(
        409,
        'ALREADY_REDEEMED_COUPON',
        'Each eligible account can redeem only one promotional coupon.'
      );
    }

    const couponRes = await client.query<{
      id: string;
      code: string;
      reward_amount: number;
      status: CouponStatus;
      assigned_user_id: string | null;
      redeemed_by_user_id: string | null;
    }>(
      `SELECT id, code, reward_amount, status, assigned_user_id, redeemed_by_user_id
       FROM promotional_coupons
       WHERE code = $1
       FOR UPDATE`,
      [code]
    );

    if (couponRes.rows.length === 0) {
      throw new CouponOperationError(404, 'COUPON_NOT_FOUND', 'Invalid promotional coupon code.');
    }

    const coupon = couponRes.rows[0];
    if (coupon.status === 'REDEEMED' || coupon.redeemed_by_user_id) {
      throw new CouponOperationError(409, 'COUPON_ALREADY_REDEEMED', 'This promotional coupon has already been redeemed.');
    }
    if (coupon.status !== 'ASSIGNED' || !coupon.assigned_user_id) {
      throw new CouponOperationError(
        400,
        'COUPON_NOT_ASSIGNED',
        'This coupon has not been issued to a registered account yet.'
      );
    }
    if (coupon.assigned_user_id !== redeemerUserId) {
      throw new CouponOperationError(
        403,
        'COUPON_NON_TRANSFERABLE',
        'This coupon is non-transferable and can only be redeemed by the account it was issued to.'
      );
    }

    const rewardAmount = Number(coupon.reward_amount || COUPON_REWARD_INR);
    const walletTxRef = `promo_cpn_${crypto.randomUUID()}`;
    const redeemedAt = new Date();

    const updatedCoupon = await client.query<{ id: string }>(
      `UPDATE promotional_coupons
       SET status = 'REDEEMED',
           redeemed_by_user_id = $1,
           redeemed_at = $2,
           wallet_tx_ref = $3
       WHERE id = $4 AND status = 'ASSIGNED' AND redeemed_by_user_id IS NULL
       RETURNING id`,
      [redeemerUserId, redeemedAt, walletTxRef, coupon.id]
    );
    if (updatedCoupon.rows.length === 0) {
      throw new CouponOperationError(409, 'COUPON_CONFLICT', 'Coupon could not be redeemed due to a concurrent update.');
    }

    const nextPromoBalance =
      Math.round((Number(userRes.rows[0].promotional_wallet_balance || 0) + rewardAmount) * 100) / 100;

    // Credit promotional_wallet_balance ONLY (real-money wallet_balance remains untouched; issuer gets no reward)
    await client.query(
      `UPDATE users
       SET promotional_wallet_balance = $1,
           updated_at = $2
       WHERE id = $3`,
      [nextPromoBalance, redeemedAt, redeemerUserId]
    );

    await client.query(
      `INSERT INTO wallet_ledger (
         id, user_id, entry_type, amount, balance_after,
         reference_type, reference_id, idempotency_key, status, created_at
       ) VALUES ($1, $2, 'PROMOTIONAL_COUPON_CREDIT', $3, $4, 'PROMOTIONAL_COUPON', $5, $6, 'POSTED', $7)`,
      [
        walletTxRef,
        redeemerUserId,
        rewardAmount,
        nextPromoBalance,
        coupon.id,
        `coupon_redeem:${coupon.id}`,
        redeemedAt,
      ]
    );

    await client.query('COMMIT');
    return {
      success: true,
      code: coupon.code,
      rewardAmount,
      promotionalWalletBalance: nextPromoBalance,
      walletTxRef,
      issuerUserId: coupon.assigned_user_id,
      redeemedAt: redeemedAt.toISOString(),
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export interface SqliteLikeDb {
  prepare: (sql: string) => {
    get: (...params: any[]) => any;
    run: (...params: any[]) => { changes?: number | bigint };
  };
  exec: (sql: string) => void;
}

export function getCouponInventorySummarySqlite(db: SqliteLikeDb): CouponInventorySummary {
  const row = db
    .prepare(
      `
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'AVAILABLE' THEN 1 ELSE 0 END) AS available,
        SUM(CASE WHEN status = 'ASSIGNED' THEN 1 ELSE 0 END) AS assigned,
        SUM(CASE WHEN status = 'REDEEMED' THEN 1 ELSE 0 END) AS redeemed,
        COUNT(DISTINCT code) AS unique_codes,
        COALESCE(MIN(reward_amount), 0) AS min_reward,
        COALESCE(MAX(reward_amount), 0) AS max_reward,
        COALESCE(SUM(reward_amount), 0) AS total_pool_value,
        COUNT(assigned_user_id) AS assigned_users_count,
        COUNT(redeemed_by_user_id) AS redeemed_users_count,
        COUNT(wallet_tx_ref) AS wallet_tx_refs_count
      FROM promotional_coupons
      `
    )
    .get();

  return {
    total: Number(row?.total || 0),
    available: Number(row?.available || 0),
    assigned: Number(row?.assigned || 0),
    redeemed: Number(row?.redeemed || 0),
    uniqueCodes: Number(row?.unique_codes || 0),
    minRewardAmountInr: Number(row?.min_reward || 0),
    maxRewardAmountInr: Number(row?.max_reward || 0),
    totalPoolValueInr: Number(row?.total_pool_value || 0),
    assignedUsersCount: Number(row?.assigned_users_count || 0),
    redeemedUsersCount: Number(row?.redeemed_users_count || 0),
    walletTxRefsCount: Number(row?.wallet_tx_refs_count || 0),
  };
}

export function seedInitialCouponBatchSqlite(db: SqliteLikeDb): CouponSeedResult {
  const existing = db
    .prepare('SELECT COUNT(*) AS count FROM promotional_coupons WHERE batch_key = ?')
    .get(INITIAL_COUPON_BATCH_KEY);

  const existingCount = Number(existing?.count || 0);
  if (existingCount > 0) {
    return {
      inserted: 0,
      skipped: true,
      reason: `Batch "${INITIAL_COUPON_BATCH_KEY}" already seeded (${existingCount} coupons exist).`,
      summary: getCouponInventorySummarySqlite(db),
    };
  }

  const batch = generateUniqueCouponBatch(
    INITIAL_COUPON_BATCH_SIZE,
    COUPON_REWARD_INR,
    INITIAL_COUPON_BATCH_KEY
  );
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO promotional_coupons (
      id, code, reward_amount, status, batch_key,
      assigned_user_id, redeemed_by_user_id, created_at,
      assigned_at, redeemed_at, wallet_tx_ref
    ) VALUES (?, ?, ?, ?, ?, NULL, NULL, ?, NULL, NULL, NULL)
  `);

  db.exec('BEGIN');
  let inserted = 0;
  try {
    for (const coupon of batch) {
      const info = stmt.run(
        coupon.id,
        coupon.code,
        coupon.rewardAmount,
        coupon.status,
        coupon.batchKey,
        now
      );
      inserted += Number(info?.changes || 0);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    inserted,
    skipped: false,
    summary: getCouponInventorySummarySqlite(db),
  };
}

export function assignCouponToEligibleUserSqlite(
  db: SqliteLikeDb,
  userId: string,
  role: string
): AssignedCouponInfo | null {
  if (!isCouponEligibleRole(role)) return null;

  const existing = db
    .prepare(
      `SELECT id, code, reward_amount, status, assigned_at, redeemed_at
       FROM promotional_coupons
       WHERE assigned_user_id = ?
       LIMIT 1`
    )
    .get(userId);
  if (existing) {
    return {
      id: existing.id,
      code: existing.code,
      rewardAmount: Number(existing.reward_amount),
      status: existing.status,
      assignedAt: existing.assigned_at || null,
      redeemedAt: existing.redeemed_at || null,
    };
  }

  const available = db
    .prepare(
      `SELECT id, code, reward_amount
       FROM promotional_coupons
       WHERE status = 'AVAILABLE'
       ORDER BY created_at ASC, id ASC
       LIMIT 1`
    )
    .get();
  if (!available) return null;

  const now = new Date().toISOString();
  const res = db
    .prepare(
      `UPDATE promotional_coupons
       SET status = 'ASSIGNED', assigned_user_id = ?, assigned_at = ?
       WHERE id = ? AND status = 'AVAILABLE'`
    )
    .run(userId, now, available.id);

  if (Number(res?.changes || 0) === 0) return null;
  return {
    id: available.id,
    code: available.code,
    rewardAmount: Number(available.reward_amount),
    status: 'ASSIGNED',
    assignedAt: now,
    redeemedAt: null,
  };
}

export function redeemCouponSqlite(
  db: SqliteLikeDb,
  redeemerUserId: string,
  redeemerRole: string,
  rawCode: string
): CouponRedeemResult {
  if (!isCouponEligibleRole(redeemerRole)) {
    throw new CouponOperationError(
      403,
      'COUPON_ROLE_INELIGIBLE',
      'Property Seeker accounts are not eligible for promotional coupon redemption.'
    );
  }
  const code = normalizeCouponCode(rawCode);
  if (!/^PS-[A-Z0-9]{8}$/.test(code)) {
    throw new CouponOperationError(400, 'INVALID_COUPON_FORMAT', 'Please enter a valid coupon code (e.g. PS-XXXXXXXX).');
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    const user = db
      .prepare('SELECT id, role, COALESCE(promotional_wallet_balance, 0) AS promotional_wallet_balance FROM users WHERE id = ?')
      .get(redeemerUserId);
    if (!user) throw new CouponOperationError(404, 'USER_NOT_FOUND', 'Account not found.');
    if (!isCouponEligibleRole(user.role)) {
      throw new CouponOperationError(403, 'COUPON_ROLE_INELIGIBLE', 'Account role is not eligible.');
    }

    const alreadyRedeemed = db
      .prepare('SELECT id FROM promotional_coupons WHERE redeemed_by_user_id = ? LIMIT 1')
      .get(redeemerUserId);
    if (alreadyRedeemed) {
      throw new CouponOperationError(409, 'ALREADY_REDEEMED_COUPON', 'Each eligible account can redeem only one promotional coupon.');
    }

    const coupon = db
      .prepare('SELECT id, code, reward_amount, status, assigned_user_id, redeemed_by_user_id FROM promotional_coupons WHERE code = ?')
      .get(code);
    if (!coupon) throw new CouponOperationError(404, 'COUPON_NOT_FOUND', 'Invalid promotional coupon code.');
    if (coupon.status === 'REDEEMED' || coupon.redeemed_by_user_id) {
      throw new CouponOperationError(409, 'COUPON_ALREADY_REDEEMED', 'This promotional coupon has already been redeemed.');
    }
    if (coupon.status !== 'ASSIGNED' || !coupon.assigned_user_id) {
      throw new CouponOperationError(400, 'COUPON_NOT_ASSIGNED', 'This coupon has not been issued to a registered account yet.');
    }
    if (coupon.assigned_user_id !== redeemerUserId) {
      throw new CouponOperationError(403, 'COUPON_NON_TRANSFERABLE', 'This coupon is non-transferable and can only be redeemed by the account it was issued to.');
    }

    const rewardAmount = Number(coupon.reward_amount || COUPON_REWARD_INR);
    const walletTxRef = `promo_cpn_${crypto.randomUUID()}`;
    const redeemedAt = new Date().toISOString();

    const upd = db
      .prepare(
        `UPDATE promotional_coupons
         SET status = 'REDEEMED', redeemed_by_user_id = ?, redeemed_at = ?, wallet_tx_ref = ?
         WHERE id = ? AND status = 'ASSIGNED' AND redeemed_by_user_id IS NULL`
      )
      .run(redeemerUserId, redeemedAt, walletTxRef, coupon.id);
    if (Number(upd?.changes || 0) === 0) {
      throw new CouponOperationError(409, 'COUPON_CONFLICT', 'Concurrent coupon redemption conflict.');
    }

    const nextPromoBalance = Math.round((Number(user.promotional_wallet_balance || 0) + rewardAmount) * 100) / 100;
    db.prepare('UPDATE users SET promotional_wallet_balance = ? WHERE id = ?').run(nextPromoBalance, redeemerUserId);
    db.prepare(
      `INSERT INTO wallet_ledger (
         id, user_id, entry_type, amount, balance_after,
         reference_type, reference_id, idempotency_key, status, created_at
       ) VALUES (?, ?, 'PROMOTIONAL_COUPON_CREDIT', ?, ?, 'PROMOTIONAL_COUPON', ?, ?, 'POSTED', ?)`
    ).run(walletTxRef, redeemerUserId, rewardAmount, nextPromoBalance, coupon.id, `coupon_redeem:${coupon.id}`, redeemedAt);

    db.exec('COMMIT');
    return {
      success: true,
      code: coupon.code,
      rewardAmount,
      promotionalWalletBalance: nextPromoBalance,
      walletTxRef,
      issuerUserId: coupon.assigned_user_id,
      redeemedAt,
    };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
