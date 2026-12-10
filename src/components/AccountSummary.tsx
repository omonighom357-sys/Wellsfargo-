import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Copy,
  Download,
  Lock,
  MoreHorizontal,
  RotateCcw,
  Unlock,
  X,
} from 'lucide-react';
import { BankingState, DashboardTab, TransactionWithBalance } from '../types/banking';
import { formatMoney, formatShortDate } from '../data/seed';

interface AccountSummaryProps {
  state: BankingState;
  transactionsWithBalance: TransactionWithBalance[];
  onNavigateTab: (tab: DashboardTab) => void;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onDownloadCsv: () => void;
  onRequestReset: () => void;
  onNotify: (msg: string) => void;
}

type ExploreTopic =
  | null
  | 'all'
  | 'checking'
  | 'savings'
  | 'cards'
  | 'loans'
  | 'fico'
  | 'goals';

export const AccountSummary: React.FC<AccountSummaryProps> = ({
  state,
  transactionsWithBalance,
  onNavigateTab,
  onOpenDeposit,
  onOpenWithdraw,
  onDownloadCsv,
  onRequestReset,
  onNotify,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedRouting, setCopiedRouting] = useState(false);
  const [cardLocked, setCardLocked] = useState(false);
  const [exploreTopic, setExploreTopic] = useState<ExploreTopic>(null);

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const { monthIn, monthOut } = useMemo(() => {
    let inSum = 0;
    let outSum = 0;
    state.tx.forEach((t) => {
      const d = new Date(t.d + 'T12:00:00');
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        if (t.amt > 0) inSum += t.amt;
        else outSum += Math.abs(t.amt);
      }
    });
    return { monthIn: inSum, monthOut: outSum };
  }, [state.tx, currentMonth, currentYear]);

  const monthlyBars = useMemo(() => {
    const months: Array<{ key: string; label: string; inflows: number; outflows: number }> = [];
    const anchor = new Date(currentYear, currentMonth, 1);
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(anchor.getFullYear(), anchor.getMonth() - i, 1);
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      months.push({
        key: `${y}-${m}`,
        label: dt.toLocaleDateString('en-US', { month: 'short' }),
        inflows: 0,
        outflows: 0,
      });
    }
    const map = new Map(months.map((m) => [m.key, m]));
    state.tx.forEach((t) => {
      const key = t.d.slice(0, 7);
      const bucket = map.get(key);
      if (bucket) {
        if (t.amt > 0) bucket.inflows += t.amt;
        else bucket.outflows += Math.abs(t.amt);
      }
    });
    const maxVal = Math.max(1, ...months.map((m) => Math.max(m.inflows, m.outflows)));
    return { months, maxVal };
  }, [state.tx, currentMonth, currentYear]);

  const recentTx = transactionsWithBalance.slice(0, 5);
  const creditUtilization = ((state.creditBalance / state.creditLimit) * 100).toFixed(1);

  const copyRouting = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText('121000248');
      setCopiedRouting(true);
      onNotify('Routing number 121000248 copied');
      setTimeout(() => setCopiedRouting(false), 2000);
    } catch {
      onNotify('Routing number: 121000248');
    }
  };

  // FICO arc calculation (820 / 850)
  const ficoRadius = 21;
  const ficoCirc = 2 * Math.PI * ficoRadius;
  const ficoPct = 820 / 850;
  const ficoDash = ficoCirc * ficoPct;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Primary Accounts Stack (Source of Truth Hierarchy) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Everyday Checking Card */}
        <section className="lg:col-span-7 bg-white border border-[#EAE4DE] rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(23,20,19,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigateTab('activity')}
                className="text-left group cursor-pointer"
              >
                <span className="text-xs sm:text-[13px] font-bold tracking-[0.05em] text-[#171413] uppercase group-hover:text-[#D71E28] transition-colors">
                  EVERYDAY CHECKING ...4821
                </span>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={copyRouting}
                  className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-[#5A469B] hover:underline cursor-pointer"
                >
                  <span>Routing 121000248</span>
                  {copiedRouting ? (
                    <Check className="w-3.5 h-3.5 text-[#0A7E3E]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((v) => !v)}
                    className="w-8 h-8 rounded-full hover:bg-[#F5F1ED] grid place-items-center text-[#3D3633] cursor-pointer"
                    aria-label="Checking account options"
                    aria-expanded={menuOpen}
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                  {menuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-20"
                        onClick={() => setMenuOpen(false)}
                        aria-hidden="true"
                      />
                      <div className="absolute right-0 mt-1.5 w-60 bg-white border border-[#E4DFDA] rounded-xl shadow-lg py-1.5 z-30">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onNavigateTab('activity');
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm text-[#171413] hover:bg-[#FAF8F6] cursor-pointer"
                        >
                          View account activity
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onOpenDeposit();
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm text-[#171413] hover:bg-[#FAF8F6] cursor-pointer"
                        >
                          Deposit funds
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onOpenWithdraw();
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm text-[#171413] hover:bg-[#FAF8F6] cursor-pointer"
                        >
                          Withdraw funds
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onDownloadCsv();
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm text-[#171413] hover:bg-[#FAF8F6] flex items-center gap-2 cursor-pointer"
                        >
                          <Download className="w-4 h-4 text-[#6E6663]" />
                          <span>Download statement (CSV)</span>
                        </button>
                        <div className="my-1 border-t border-[#F0ECE8]" />
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onRequestReset();
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm text-[#D71E28] hover:bg-[#FAF8F6] flex items-center gap-2 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>Restore account defaults</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div
              onClick={() => onNavigateTab('activity')}
              className="mt-2 cursor-pointer group"
            >
              <div className="text-[34px] sm:text-[42px] font-light tracking-tight text-[#171413] tabular-nums leading-tight">
                {formatMoney(state.balance)}
              </div>
              <div className="text-xs sm:text-sm text-[#6E6663] mt-1 tabular-nums">
                Available balance · Ledger {formatMoney(state.balance)}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#F0ECE8] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenDeposit}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D71E28] hover:bg-[#B01C24] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold rounded-full transition-all whitespace-nowrap cursor-pointer"
              >
                <ArrowDownLeft className="w-3.5 h-3.5" />
                <span>Deposit</span>
              </button>
              <button
                type="button"
                onClick={onOpenWithdraw}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-[#FAF8F6] active:scale-[0.98] text-[#171413] border border-[#C9C1BC] text-xs sm:text-sm font-semibold rounded-full transition-all whitespace-nowrap cursor-pointer"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>Withdraw</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !cardLocked;
                  setCardLocked(next);
                  onNotify(next ? 'Debit card ••••4821 locked' : 'Debit card ••••4821 unlocked');
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 border text-xs sm:text-sm font-medium rounded-full transition-all whitespace-nowrap cursor-pointer ${
                  cardLocked
                    ? 'bg-[#FFF3E0] border-[#E6B86A] text-[#7A4B00]'
                    : 'bg-[#FAF8F6] hover:bg-[#F3EFEA] border-[#E4DFDA] text-[#3D3633]'
                }`}
              >
                {cardLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>{cardLocked ? 'Unlock card' : 'Lock card'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('activity')}
              className="text-xs sm:text-sm font-semibold text-[#5A469B] hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>Activity</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Secondary Accounts Column (Way2Save + Active Cash Card) */}
        <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-5">
          {/* Way2Save Card */}
          <section
            onClick={() => onNavigateTab('transfer')}
            className="bg-white border border-[#EAE4DE] rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(23,20,19,0.04)] hover:border-[#D6CEC6] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-[13px] font-bold tracking-[0.05em] text-[#171413] uppercase">
                WAY2SAVE ...7714
              </span>
              <span className="text-xs font-semibold text-[#5A469B] inline-flex items-center gap-0.5">
                Transfer <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="text-[30px] sm:text-[34px] font-light tracking-tight text-[#171413] tabular-nums leading-tight mt-2">
              {formatMoney(state.savingsBalance)}
            </div>
            <div className="text-xs text-[#6E6663] mt-1">Available balance</div>
          </section>

          {/* Active Cash Card */}
          <section
            onClick={() => onNavigateTab('transfer')}
            className="bg-white border border-[#EAE4DE] rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(23,20,19,0.04)] hover:border-[#D6CEC6] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-[13px] font-bold tracking-[0.05em] text-[#171413] uppercase">
                ACTIVE CASH CARD ...3390
              </span>
              <span className="text-xs font-semibold text-[#5A469B] inline-flex items-center gap-0.5">
                Pay card <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="text-[28px] sm:text-[32px] font-light tracking-tight text-[#171413] tabular-nums leading-tight mt-2">
              {formatMoney(state.creditBalance)}
            </div>
            <div className="text-xs text-[#6E6663] mt-1 tabular-nums">
              Current balance · {formatMoney(Math.max(0, state.creditLimit - state.creditBalance))} available credit
            </div>
          </section>
        </div>
      </div>

      {/* Open an Account + FICO Score Row (matching reference layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Open an account Card */}
        <section className="lg:col-span-7 bg-white border border-[#EAE4DE] rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(23,20,19,0.04)]">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base sm:text-lg font-semibold text-[#171413]">
              Open an account
            </h2>
            <button
              type="button"
              onClick={() => setExploreTopic('all')}
              className="text-xs sm:text-sm font-semibold text-[#5A469B] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
            >
              <span>Explore all</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-4 text-center">
            {/* Checking */}
            <button
              type="button"
              onClick={() => setExploreTopic('checking')}
              className="flex flex-col items-center gap-2 p-2 rounded-xl hover:bg-[#FAF8F6] transition-colors cursor-pointer group"
            >
              <div className="w-11 h-11 grid place-items-center">
                <svg viewBox="0 0 44 44" className="w-10 h-10" aria-hidden="true">
                  <rect x="11" y="6" width="22" height="32" rx="3" fill="#EDE7F6" stroke="#5A469B" strokeWidth="1.5" />
                  <rect x="14" y="13" width="16" height="10" rx="2" fill="#FFCD41" />
                  <rect x="16" y="16" width="6" height="2" rx="1" fill="#D71E28" />
                  <line x1="18" y1="33" x2="26" y2="33" stroke="#5A469B" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </div>
              <span className="text-xs font-medium text-[#5A469B] group-hover:underline leading-tight">
                Checking
              </span>
            </button>

            {/* Savings & CDs */}
            <button
              type="button"
              onClick={() => setExploreTopic('savings')}
              className="flex flex-col items-center gap-2 p-2 rounded-xl hover:bg-[#FAF8F6] transition-colors cursor-pointer group"
            >
              <div className="w-11 h-11 grid place-items-center">
                <svg viewBox="0 0 44 44" className="w-10 h-10" aria-hidden="true">
                  <circle cx="20" cy="13" r="4.5" fill="#FFCD41" />
                  <circle cx="27" cy="15" r="3.5" fill="#F2B705" />
                  <rect x="9" y="17" width="26" height="17" rx="3.5" fill="#F58220" />
                  <rect x="26" y="22" width="10" height="7" rx="2" fill="#D9650B" />
                  <circle cx="29.5" cy="25.5" r="1.5" fill="#FFF3E0" />
                </svg>
              </div>
              <span className="text-xs font-medium text-[#5A469B] group-hover:underline leading-tight">
                Savings &amp; CDs
              </span>
            </button>

            {/* Credit cards */}
            <button
              type="button"
              onClick={() => setExploreTopic('cards')}
              className="flex flex-col items-center gap-2 p-2 rounded-xl hover:bg-[#FAF8F6] transition-colors cursor-pointer group"
            >
              <div className="w-11 h-11 grid place-items-center">
                <svg viewBox="0 0 44 44" className="w-10 h-10" aria-hidden="true">
                  <rect x="11" y="10" width="24" height="16" rx="2.5" fill="#FFCD41" />
                  <rect x="8" y="15" width="25" height="17" rx="2.5" fill="#D71E28" />
                  <rect x="12" y="20" width="6" height="4" rx="1" fill="#FFE082" />
                  <line x1="12" y1="28" x2="22" y2="28" stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </div>
              <span className="text-xs font-medium text-[#5A469B] group-hover:underline leading-tight">
                Credit cards
              </span>
            </button>

            {/* Loans */}
            <button
              type="button"
              onClick={() => setExploreTopic('loans')}
              className="flex flex-col items-center gap-2 p-2 rounded-xl hover:bg-[#FAF8F6] transition-colors cursor-pointer group"
            >
              <div className="w-11 h-11 grid place-items-center">
                <svg viewBox="0 0 44 44" className="w-10 h-10" aria-hidden="true">
                  <path d="M22 9L8 21h4v13h20V21h4L22 9z" fill="#E3EDF7" stroke="#5A78A0" strokeWidth="1.3" strokeLinejoin="round" />
                  <rect x="19" y="24" width="6" height="10" rx="1" fill="#8EA7C8" />
                  <circle cx="11" cy="30" r="3.5" fill="#4CAF50" />
                  <rect x="24" y="29" width="12" height="5" rx="2" fill="#D71E28" />
                </svg>
              </div>
              <span className="text-xs font-medium text-[#5A469B] group-hover:underline leading-tight">
                Loans
              </span>
            </button>
          </div>
        </section>

        {/* FICO Score Card */}
        <section
          onClick={() => setExploreTopic('fico')}
          className="lg:col-span-5 bg-white border border-[#EAE4DE] rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(23,20,19,0.04)] flex items-center gap-4 hover:border-[#D6CEC6] transition-colors cursor-pointer"
        >
          <div className="relative w-14 h-14 shrink-0 grid place-items-center">
            <svg viewBox="0 0 52 52" className="w-14 h-14 -rotate-90" aria-hidden="true">
              <circle
                cx="26"
                cy="26"
                r={ficoRadius}
                fill="none"
                stroke="#EAE4DE"
                strokeWidth="3.5"
              />
              <circle
                cx="26"
                cy="26"
                r={ficoRadius}
                fill="none"
                stroke="#0A9948"
                strokeWidth="3.5"
                strokeDasharray={`${ficoDash} ${ficoCirc}`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-base font-medium text-[#171413] tabular-nums">
              820
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="text-sm sm:text-[15px] font-semibold text-[#171413] leading-snug">
              Your FICO® Score went up 20 points
            </div>
            <div className="text-xs text-[#6E6663] mt-1 tabular-nums">
              Updated Dec 10, 2026
            </div>
          </div>

          <ChevronRight className="w-4 h-4 text-[#6E6663] shrink-0" />
        </section>
      </div>

      {/* Build for your future + Monthly Activity Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Build for your future */}
        <section
          onClick={() => setExploreTopic('goals')}
          className="lg:col-span-5 bg-white border border-[#EAE4DE] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(23,20,19,0.04)] flex items-stretch hover:border-[#D6CEC6] transition-colors cursor-pointer"
        >
          <div className="w-28 sm:w-36 shrink-0 bg-gradient-to-br from-[#01222D] via-[#044759] to-[#086B82] p-4 flex flex-col justify-between text-white">
            <span className="text-[11px] font-medium text-[#B8DFE8]">Planning</span>
            <div className="space-y-1">
              <div className="w-8 h-1 bg-[#FFCD41] rounded-full" />
              <div className="text-xs font-semibold leading-snug text-white">
                LifeSync® Goals
              </div>
            </div>
          </div>
          <div className="p-5 flex flex-col justify-between flex-1">
            <div>
              <h3 className="text-base font-semibold text-[#171413]">
                Build for your future
              </h3>
              <p className="text-sm text-[#5C5552] mt-1 leading-snug">
                Set financial goals and track savings milestones alongside your accounts.
              </p>
            </div>
            <div className="mt-3 text-xs font-semibold text-[#5A469B] inline-flex items-center gap-1">
              <span>Review goals</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </section>

        {/* Monthly Cashflow & KPIs */}
        <section className="lg:col-span-7 bg-white border border-[#EAE4DE] rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(23,20,19,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#171413]">
                This month &amp; 6-month cashflow
              </h2>
              <p className="text-xs text-[#6E6663] mt-0.5 tabular-nums">
                Inflows <strong className="text-[#0A7E3E]">+{formatMoney(monthIn)}</strong> · Outflows{' '}
                <strong className="text-[#171413]">-{formatMoney(monthOut)}</strong>
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#6E6663]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0A7E3E]" />
                Inflows
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[#171413]" />
                Outflows
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-6 gap-2 sm:gap-3 items-end h-28 pt-2 border-b border-[#EAE4DE] pb-2">
            {monthlyBars.months.map((m) => {
              const inPct = Math.max(4, Math.round((m.inflows / monthlyBars.maxVal) * 100));
              const outPct = Math.max(4, Math.round((m.outflows / monthlyBars.maxVal) * 100));
              return (
                <div key={m.key} className="flex flex-col items-center h-full justify-end gap-1.5">
                  <div className="w-full flex items-end justify-center gap-1 h-20">
                    <div
                      title={`${m.label} inflows: ${formatMoney(m.inflows)}`}
                      className="w-2.5 sm:w-3.5 bg-[#0A7E3E] rounded-t-[2px]"
                      style={{ height: `${m.inflows > 0 ? inPct : 2}%` }}
                    />
                    <div
                      title={`${m.label} outflows: ${formatMoney(m.outflows)}`}
                      className="w-2.5 sm:w-3.5 bg-[#171413] rounded-t-[2px]"
                      style={{ height: `${m.outflows > 0 ? outPct : 2}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#6E6663]">{m.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent Activity Preview */}
      <section className="bg-white border border-[#EAE4DE] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(23,20,19,0.04)]">
        <div className="px-5 sm:px-6 py-4 border-b border-[#EAE4DE] flex items-center justify-between gap-4">
          <h2 className="text-base sm:text-lg font-semibold text-[#171413]">Recent activity</h2>
          <button
            type="button"
            onClick={() => onNavigateTab('activity')}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#5A469B] hover:underline whitespace-nowrap cursor-pointer"
          >
            <span>View all activity</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-[#F0ECE8]">
          {recentTx.map((tx) => {
            const isCredit = tx.amt > 0;
            return (
              <div
                key={tx.id}
                className="px-5 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 hover:bg-[#FAF8F6] transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#171413] truncate">{tx.desc}</div>
                  <div className="text-xs text-[#6E6663] mt-0.5 flex items-center gap-2">
                    <span className="tabular-nums">{formatShortDate(tx.d)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tx.cat}</span>
                  </div>
                </div>
                <div className="sm:text-right flex sm:block items-baseline justify-between gap-4 shrink-0">
                  <div
                    className={`text-sm font-semibold tabular-nums ${
                      isCredit ? 'text-[#0A7E3E]' : 'text-[#171413]'
                    }`}
                  >
                    {isCredit ? '+' : '-'}
                    {formatMoney(Math.abs(tx.amt))}
                  </div>
                  <div className="text-xs text-[#6E6663] tabular-nums">
                    Bal {formatMoney(tx.runningBalance)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Explore / FICO / Goals Sheet Modal */}
      {exploreTopic && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setExploreTopic(null)}
        >
          <div
            className="bg-white border border-[#E4DFDA] rounded-t-2xl sm:rounded-2xl max-w-md w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#D6CEC6] rounded-full mx-auto mb-4 sm:hidden" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setExploreTopic(null)}
              className="absolute right-4 top-4 p-1.5 text-[#6E6663] hover:text-[#171413] cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            {exploreTopic === 'fico' && (
              <div>
                <div className="text-xs font-medium text-[#0A7E3E]">Credit Health</div>
                <h3 className="font-serif text-2xl font-semibold text-[#171413] mt-1">
                  FICO® Score 8: 820
                </h3>
                <p className="text-sm text-[#5C5552] mt-2 leading-relaxed">
                  Your score increased 20 points since last month, placing you in the Exceptional credit range (800–850).
                </p>
                <div className="mt-4 bg-[#FAF8F6] border border-[#E4DFDA] rounded-xl p-4 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#6E6663]">Credit card utilization</span>
                    <span className="font-semibold text-[#0A7E3E] tabular-nums">{creditUtilization}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E6663]">On-time payment history</span>
                    <span className="font-semibold text-[#171413] tabular-nums">100%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E6663]">Active Cash Card limit</span>
                    <span className="font-semibold text-[#171413] tabular-nums">{formatMoney(state.creditLimit)}</span>
                  </div>
                </div>
                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setExploreTopic(null);
                      onNavigateTab('transfer');
                    }}
                    className="px-5 py-2 text-sm font-semibold text-white bg-[#D71E28] hover:bg-[#B01C24] rounded-full cursor-pointer"
                  >
                    Pay Active Cash Card
                  </button>
                </div>
              </div>
            )}

            {exploreTopic === 'goals' && (
              <div>
                <div className="text-xs font-medium text-[#5A469B]">LifeSync® Planning</div>
                <h3 className="font-serif text-2xl font-semibold text-[#171413] mt-1">
                  Build for your future
                </h3>
                <p className="text-sm text-[#5C5552] mt-2 leading-relaxed">
                  Track your Way2Save® reserve alongside your checking liquidity and automate monthly savings transfers.
                </p>
                <div className="mt-4 bg-[#FAF8F6] border border-[#E4DFDA] rounded-xl p-4 space-y-3 text-sm">
                  <div>
                    <div className="flex justify-between font-medium text-[#171413]">
                      <span>Emergency Reserve (Way2Save ••••7714)</span>
                      <span className="tabular-nums">{formatMoney(state.savingsBalance)}</span>
                    </div>
                    <div className="w-full h-2 bg-[#E4DFDA] rounded-full mt-2 overflow-hidden">
                      <div
                        className="h-full bg-[#0A7E3E] rounded-full"
                        style={{ width: `${Math.min(100, Math.round((state.savingsBalance / 100000) * 100))}%` }}
                      />
                    </div>
                    <div className="text-xs text-[#6E6663] mt-1 tabular-nums">
                      Goal target: $100,000.00
                    </div>
                  </div>
                </div>
                <div className="mt-5 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setExploreTopic(null);
                      onNavigateTab('transfer');
                    }}
                    className="px-5 py-2 text-sm font-semibold text-white bg-[#D71E28] hover:bg-[#B01C24] rounded-full cursor-pointer"
                  >
                    Transfer to Savings
                  </button>
                </div>
              </div>
            )}

            {(exploreTopic === 'all' ||
              exploreTopic === 'checking' ||
              exploreTopic === 'savings' ||
              exploreTopic === 'cards' ||
              exploreTopic === 'loans') && (
              <div>
                <div className="text-xs font-medium text-[#5A469B]">Account Options</div>
                <h3 className="font-serif text-2xl font-semibold text-[#171413] mt-1">
                  {exploreTopic === 'checking'
                    ? 'Everyday Checking'
                    : exploreTopic === 'savings'
                    ? 'Way2Save® Savings & CDs'
                    : exploreTopic === 'cards'
                    ? 'Active Cash® Credit Card'
                    : exploreTopic === 'loans'
                    ? 'Home & Personal Loans'
                    : 'Explore Accounts'}
                </h3>
                <p className="text-sm text-[#5C5552] mt-2 leading-relaxed">
                  {exploreTopic === 'checking' &&
                    'Your active Everyday Checking ••••4821 includes $0 monthly fees with qualifying direct deposits and instant deposit/withdrawal tools.'}
                  {exploreTopic === 'savings' &&
                    'Your Way2Save® Savings ••••7714 currently holds ' +
                      formatMoney(state.savingsBalance) +
                      ' with instant $0 transfers from Everyday Checking.'}
                  {exploreTopic === 'cards' &&
                    'Your Active Cash Card ••••3390 earns unlimited 2% cash rewards with ' +
                      formatMoney(Math.max(0, state.creditLimit - state.creditBalance)) +
                      ' in available credit.'}
                  {exploreTopic === 'loans' &&
                    'Manage recurring housing payments like Cascade Mortgage Co directly through Bill Pay.'}
                  {exploreTopic === 'all' &&
                    'Your personal portfolio includes Everyday Checking ••••4821, Way2Save Savings ••••7714, and Active Cash Card ••••3390.'}
                </p>
                <div className="mt-5 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setExploreTopic(null)}
                    className="px-4 py-2 text-sm font-medium text-[#3D3633] border border-[#C9C1BC] rounded-full hover:bg-[#FAF8F6] cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const target =
                        exploreTopic === 'checking'
                          ? 'activity'
                          : exploreTopic === 'loans'
                          ? 'billpay'
                          : 'transfer';
                      setExploreTopic(null);
                      onNavigateTab(target);
                    }}
                    className="px-5 py-2 text-sm font-semibold text-white bg-[#D71E28] hover:bg-[#B01C24] rounded-full cursor-pointer"
                  >
                    {exploreTopic === 'checking'
                      ? 'View Activity'
                      : exploreTopic === 'loans'
                      ? 'Open Bill Pay'
                      : 'Open Transfer'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
