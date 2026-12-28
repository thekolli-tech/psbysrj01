import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { readApiResponse } from '../../lib/apiResponse';
import { Wallet, ShieldCheck, ArrowRight, X, CreditCard, Gift, Copy, CheckCircle2, AlertCircle } from 'lucide-react';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CouponAccountState {
  couponEligible: boolean;
  promotionalWalletBalance: number;
  assignedCoupon: {
    id: string;
    code: string;
    rewardAmount: number;
    status: 'AVAILABLE' | 'ASSIGNED' | 'REDEEMED';
  } | null;
  redeemedCoupon: {
    id: string;
    code: string;
    rewardAmount: number;
    walletTxRef: string | null;
  } | null;
}

export const WalletModal: React.FC<WalletModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, topUpWallet, showToast } = useApp();
  const [selectedAmount, setSelectedAmount] = useState<number>(3000);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [couponState, setCouponState] = useState<CouponAccountState | null>(null);
  const [couponInput, setCouponInput] = useState<string>('');
  const [couponLoading, setCouponLoading] = useState<boolean>(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const loadCouponState = async () => {
    try {
      const res = await fetch('/api/wallet/coupons', { credentials: 'include' });
      const parsed = await readApiResponse(res);
      if (parsed.ok && parsed.data) {
        setCouponState({
          couponEligible: Boolean(parsed.data.couponEligible),
          promotionalWalletBalance: Number(parsed.data.promotionalWalletBalance || 0),
          assignedCoupon: (parsed.data.assignedCoupon as CouponAccountState['assignedCoupon']) || null,
          redeemedCoupon: (parsed.data.redeemedCoupon as CouponAccountState['redeemedCoupon']) || null,
        });
      }
    } catch {
      // Keep wallet modal usable even if coupon fetch fails
    }
  };

  useEffect(() => {
    if (isOpen) {
      setCouponError(null);
      setCouponSuccess(null);
      loadCouponState();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const quickAmounts = [1000, 3000, 5000, 10000];

  const handleRecharge = () => {
    const amt = customAmount ? parseInt(customAmount, 10) : selectedAmount;
    if (isNaN(amt) || amt <= 0) return;
    topUpWallet(amt);
    setCustomAmount('');
    onClose();
  };

  const handleRedeemCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Please enter a promotional coupon code.');
      return;
    }
    setCouponLoading(true);
    setCouponError(null);
    setCouponSuccess(null);
    try {
      const res = await fetch('/api/wallet/coupons/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', accept: 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ code }),
      });
      const parsed = await readApiResponse(res);
      if (!parsed.ok || !parsed.data?.success) {
        throw new Error(parsed.error || (parsed.data?.error as string) || 'Unable to redeem coupon.');
      }
      const reward = Number(parsed.data.rewardAmount || 2000);
      setCouponSuccess(`₹${reward.toLocaleString('en-IN')} promotional credits added to your account!`);
      setCouponInput('');
      showToast?.(`Redeemed coupon ${code} (+₹${reward.toLocaleString('en-IN')} promotional credits)`);
      await loadCouponState();
    } catch (err: any) {
      setCouponError(err?.message || 'Unable to redeem coupon.');
    } finally {
      setCouponLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="liquid-glass rounded-[24px] w-full max-w-md max-h-[92vh] flex flex-col overflow-hidden my-auto">
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Lead Credits & Wallet</h3>
              <p className="text-xs text-slate-500">Instant Pay-per-Lead unlocking</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
            aria-label="Close wallet modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-500 font-medium block">Real-Money Balance</span>
              <div className="text-xl font-extrabold text-slate-900 font-mono-numbers mt-0.5">
                ₹{Number(currentUser.walletBalance || 0).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-amber-700 font-semibold">Lead Credits</span>
            </div>

            <div className="bg-amber-50/70 p-3.5 rounded-xl border border-amber-200/80">
              <span className="text-[11px] text-amber-800 font-medium flex items-center gap-1">
                <Gift className="w-3 h-3" />
                <span>Promotional Credits</span>
              </span>
              <div className="text-xl font-extrabold text-slate-900 font-mono-numbers mt-0.5">
                ₹{Number(couponState?.promotionalWalletBalance || 0).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-amber-700 font-semibold">Separate from Real Balance</span>
            </div>
          </div>

          {couponState?.assignedCoupon && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">
                  Your Shareable Coupon (₹{couponState.assignedCoupon.rewardAmount.toLocaleString('en-IN')})
                </span>
                <span className="text-sm font-mono font-bold text-slate-900 select-all">
                  {couponState.assignedCoupon.code}
                </span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(couponState.assignedCoupon!.code);
                    setCopiedCode(true);
                    showToast?.('Coupon code copied!');
                  } catch {
                    showToast?.('Copy the coupon code manually.');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-amber-500 text-xs font-semibold text-slate-700 flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {copiedCode ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-amber-600" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          )}

          {couponState && (
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5 text-amber-600" />
                  <span>Redeem Promotional Coupon</span>
                </span>
                <span className="text-[10px] font-mono text-slate-500">₹2,000 Credit</span>
              </div>

              {!couponState.couponEligible ? (
                <p className="text-[11px] text-slate-500">
                  Property Seeker accounts are excluded from promotional coupon generation and redemption.
                </p>
              ) : couponState.redeemedCoupon ? (
                <div className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Redeemed <strong className="font-mono">{couponState.redeemedCoupon.code}</strong> (+₹
                    {couponState.redeemedCoupon.rewardAmount.toLocaleString('en-IN')} promotional credits)
                  </span>
                </div>
              ) : (
                <form onSubmit={handleRedeemCoupon} className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="PS-XXXXXXXX"
                      className="flex-1 px-3 py-2 text-xs font-mono uppercase border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <button
                      type="submit"
                      disabled={couponLoading}
                      className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      {couponLoading ? 'Applying...' : 'Redeem'}
                    </button>
                  </div>
                  {couponError && (
                    <div className="text-[11px] text-red-700 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{couponError}</span>
                    </div>
                  )}
                  {couponSuccess && (
                    <div className="text-[11px] text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{couponSuccess}</span>
                    </div>
                  )}
                </form>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Select Top-Up Credits
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {quickAmounts.map(amt => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setSelectedAmount(amt);
                    setCustomAmount('');
                  }}
                  className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-all text-left flex items-center justify-between cursor-pointer ${
                    selectedAmount === amt && !customAmount
                      ? 'border-amber-600 bg-amber-50/50 text-amber-900 ring-2 ring-amber-500/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span>₹{amt.toLocaleString('en-IN')}</span>
                  <span className="text-[11px] text-slate-400 font-normal">
                    {amt >= 5000 ? '+ Bonus' : 'Standard'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Or Enter Custom Amount (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-400 font-medium text-sm">₹</span>
              <input
                type="number"
                value={customAmount}
                onChange={(e) => {
                  setCustomAmount(e.target.value);
                  setSelectedAmount(0);
                }}
                placeholder="e.g. 15000"
                className="w-full pl-8 pr-4 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              />
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2.5 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Bank-grade 256-bit encryption. Instant activation for lead marketplace.</span>
          </div>

          <button
            onClick={handleRecharge}
            className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10 active:scale-[0.98] transition-all cursor-pointer min-h-[44px]"
          >
            <CreditCard className="w-4 h-4 text-amber-400" />
            <span>
              Recharge ₹
              {(customAmount ? parseInt(customAmount, 10) || 0 : selectedAmount).toLocaleString('en-IN')}
            </span>
            <ArrowRight className="w-4 h-4 ml-auto" />
          </button>
        </div>
      </div>
    </div>
  );
};
