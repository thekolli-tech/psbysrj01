import fs from 'node:fs';
import dotenv from 'dotenv';
import { runPostgresMigrations, checkSchemaReadiness, queryPostgres } from '../src/server/postgres.ts';
import {
  seedInitialCouponBatchPostgres,
  getCouponInventorySummaryPostgres,
  COUPON_REWARD_INR,
  INITIAL_COUPON_BATCH_SIZE,
} from '../src/server/coupons.ts';

if (fs.existsSync('.env.local')) {
  dotenv.config({ path: '.env.local' });
} else {
  dotenv.config();
}

async function main(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    console.error('[seed-coupons] DATABASE_URL is required.');
    process.exit(1);
  }

  console.log('[seed-coupons] Running additive PostgreSQL schema migration...');
  const migrated = await runPostgresMigrations();
  if (!migrated) {
    console.error('[seed-coupons] PostgreSQL migration failed.');
    process.exit(1);
  }

  const readiness = await checkSchemaReadiness();
  if (!readiness.ready) {
    console.error('[seed-coupons] Schema readiness failed. Missing tables:', readiness.missing);
    process.exit(1);
  }

  const walletBeforeRes = await queryPostgres<{ count: number; total: number }>(
    'SELECT COUNT(*)::int AS count, COALESCE(SUM(amount), 0)::bigint AS total FROM wallet_ledger'
  );
  const walletBefore = walletBeforeRes.rows[0];

  const firstRun = await seedInitialCouponBatchPostgres();
  console.log(
    '[seed-coupons] First seed run:',
    JSON.stringify({ inserted: firstRun.inserted, skipped: firstRun.skipped, reason: firstRun.reason || null })
  );

  // Verify idempotency by running a second time
  const secondRun = await seedInitialCouponBatchPostgres();
  console.log(
    '[seed-coupons] Idempotency re-run check:',
    JSON.stringify({ inserted: secondRun.inserted, skipped: secondRun.skipped, reason: secondRun.reason || null })
  );

  const walletAfterRes = await queryPostgres<{ count: number; total: number }>(
    'SELECT COUNT(*)::int AS count, COALESCE(SUM(amount), 0)::bigint AS total FROM wallet_ledger'
  );
  const walletAfter = walletAfterRes.rows[0];

  const summary = await getCouponInventorySummaryPostgres();

  const assertions = {
    exactly1000Exist: summary.total === INITIAL_COUPON_BATCH_SIZE,
    allCodesUnique: summary.uniqueCodes === INITIAL_COUPON_BATCH_SIZE,
    allAvailable: summary.available === INITIAL_COUPON_BATCH_SIZE && summary.assigned === 0 && summary.redeemed === 0,
    allReward2000: summary.minRewardAmountInr === COUPON_REWARD_INR && summary.maxRewardAmountInr === COUPON_REWARD_INR,
    noUsersAssigned: summary.assignedUsersCount === 0 && summary.redeemedUsersCount === 0,
    noWalletCredited:
      summary.walletTxRefsCount === 0 &&
      Number(walletBefore?.count || 0) === Number(walletAfter?.count || 0) &&
      Number(walletBefore?.total || 0) === Number(walletAfter?.total || 0),
    duplicateSeedPrevented: secondRun.inserted === 0 && secondRun.skipped === true,
  };

  console.log('[seed-coupons] Inventory Summary:', JSON.stringify(summary, null, 2));
  console.log('[seed-coupons] Verification Assertions:', JSON.stringify(assertions, null, 2));

  const allPassed = Object.values(assertions).every(Boolean);
  if (!allPassed) {
    console.error('[seed-coupons] One or more verification assertions failed.');
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[seed-coupons] Error:', err?.message || err);
    process.exit(1);
  });
