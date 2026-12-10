import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Bell,
  Compass,
  Download,
  Home,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Menu,
  Receipt,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BankingState, DashboardTab, TransactionWithBalance } from '../types/banking';
import {
  WITHDRAWAL_FEE,
  computeRunningBalances,
  createSeedState,
  exportTransactionsCsv,
  formatMoney,
  formatShortDate,
  todayISO,
} from '../data/seed';
import { BrandMark } from './BrandMark';
import { AccountSummary } from './AccountSummary';
import { AccountActivity } from './AccountActivity';
import { TransferPayView, TransferPayload } from './TransferPayView';
import { DepositModal, ResetConfirmModal, WithdrawModal, WithdrawPayload } from './TransactionModals';

interface BankingAppProps {
  state: BankingState;
  onUpdateState: (updater: (prev: BankingState) => BankingState) => void;
  onBackHome: () => void;
  onSignOff: () => void;
}

export const BankingApp: React.FC<BankingAppProps> = ({
  state,
  onUpdateState,
  onBackHome,
  onSignOff,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('summary');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpQuery, setHelpQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.clearTimeout((showToast as unknown as { _t?: number })._t);
    (showToast as unknown as { _t?: number })._t = window.setTimeout(() => {
      setToastMsg('');
    }, 3200);
  };

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning, Mark';
    if (h < 18) return 'Good afternoon, Mark';
    return 'Good evening, Mark';
  }, []);

  const transactionsWithBalance = useMemo(
    () => computeRunningBalances(state.tx, state.balance),
    [state.tx, state.balance]
  );

  const quickSearchResults = useMemo(() => {
    const q = helpQuery.trim().toLowerCase();
    if (!q) return transactionsWithBalance.slice(0, 4);
    return transactionsWithBalance
      .filter(
        (t) =>
          t.desc.toLowerCase().includes(q) ||
          t.cat.toLowerCase().includes(q) ||
          String(Math.abs(t.amt)).includes(q)
      )
      .slice(0, 5);
  }, [helpQuery, transactionsWithBalance]);

  const handleDepositConfirm = (amount: number, method: string): number => {
    const nextBalance = +(state.balance + amount).toFixed(2);
    onUpdateState((prev) => ({
      ...prev,
      balance: +(prev.balance + amount).toFixed(2),
      tx: [
        {
          id: `dep-${Date.now()}`,
          d: todayISO(),
          desc: `DEPOSIT - ${method.toUpperCase()}`,
          cat: 'Deposit',
          amt: amount,
        },
        ...prev.tx,
      ],
    }));
    return nextBalance;
  };

  const handleWithdrawConfirm = (payload: WithdrawPayload): number => {
    const { amount, accountHolderName, bankName, accountNumber } = payload;
    const last4 = accountNumber.length >= 4 ? accountNumber.slice(-4) : accountNumber;
    const nextBalance = +(state.balance - amount - WITHDRAWAL_FEE).toFixed(2);
    const nowId = Date.now();
    onUpdateState((prev) => ({
      ...prev,
      balance: +(prev.balance - amount - WITHDRAWAL_FEE).toFixed(2),
      tx: [
        {
          id: `fee-${nowId}`,
          d: todayISO(),
          desc: 'TAX AND SERVICE CHARGE - WITHDRAWAL FEE (1%)',
          cat: 'Fee',
          amt: -WITHDRAWAL_FEE,
        },
        {
          id: `wd-${nowId}`,
          d: todayISO(),
          desc: `WITHDRAWAL TO ${accountHolderName.toUpperCase()} - ${bankName.toUpperCase()} ••••${last4}`,
          cat: 'Withdrawal',
          amt: -amount,
        },
        ...prev.tx,
      ],
    }));
    return nextBalance;
  };

  const handleExecuteTransfer = (payload: TransferPayload) => {
    const { from, recipientName, bankName, accountNumber, amount, memo } = payload;
    const last4 = accountNumber.length >= 4 ? accountNumber.slice(-4) : accountNumber;
    const memoSuffix = memo ? ` (${memo.toUpperCase()})` : '';
    const descLine = `TRANSFER TO ${recipientName.toUpperCase()} - ${bankName.toUpperCase()} ••••${last4}${memoSuffix}`;

    onUpdateState((prev) => {
      let nextChecking = prev.balance;
      let nextSavings = prev.savingsBalance;
      const newEntries = [...prev.tx];

      if (from === 'checking') {
        nextChecking = +(nextChecking - amount).toFixed(2);
        newEntries.unshift({
          id: `tr-${Date.now()}`,
          d: todayISO(),
          desc: descLine,
          cat: 'Transfer',
          amt: -amount,
        });
      } else {
        nextSavings = +(nextSavings - amount).toFixed(2);
      }

      return {
        ...prev,
        balance: nextChecking,
        savingsBalance: nextSavings,
        tx: newEntries,
      };
    });
    showToast(`Sent ${formatMoney(amount)} to ${recipientName}`);
  };

  const handleExecuteBillPay = (payee: string, amount: number, deliverDate: string) => {
    onUpdateState((prev) => ({
      ...prev,
      balance: +(prev.balance - amount).toFixed(2),
      tx: [
        {
          id: `bp-${Date.now()}`,
          d: deliverDate || todayISO(),
          desc: `BILL PAY - ${payee.toUpperCase()}`,
          cat: 'Bill Pay',
          amt: -amount,
        },
        ...prev.tx,
      ],
    }));
    showToast(`Payment sent to ${payee}`);
  };

  const handleDownloadCsv = (rowsToExport?: TransactionWithBalance[]) => {
    exportTransactionsCsv(rowsToExport || transactionsWithBalance);
    showToast('Statement downloaded');
  };

  const handleConfirmReset = () => {
    onUpdateState(() => createSeedState());
    setResetOpen(false);
    showToast('Account balances restored to $850,000.00');
  };

  const navItems: Array<{ id: DashboardTab; label: string; icon: React.ReactNode }> = [
    { id: 'summary', label: 'Accounts', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'activity', label: 'Account Activity', icon: <ListOrdered className="w-4 h-4" /> },
    { id: 'transfer', label: 'Pay & Transfer', icon: <ArrowLeftRight className="w-4 h-4" /> },
    { id: 'billpay', label: 'Bill Pay', icon: <Receipt className="w-4 h-4" /> },
  ];

  const selectTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F2EE] text-[#231F1E] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-[#E4DFDA] sticky top-0 h-screen">
        <div className="h-16 px-5 bg-[#D71E28] border-b-4 border-[#FFCD41] flex items-center">
          <BrandMark onClick={onBackHome} variant="on-red" />
        </div>

        <div className="flex-1 px-3 py-5 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-6">
            <nav className="space-y-1" aria-label="Account navigation">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#FAF8F6] text-[#D71E28] font-semibold'
                        : 'text-[#3D3633] hover:bg-[#FAF8F6] hover:text-[#171413]'
                    }`}
                  >
                    {item.icon}
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-[#E4DFDA] space-y-1">
              <div className="px-3.5 pb-1.5 text-xs font-medium text-[#6E6663]">
                Quick actions
              </div>
              <button
                type="button"
                onClick={() => setDepositOpen(true)}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#3D3633] hover:bg-[#FAF8F6] cursor-pointer"
              >
                <ArrowDownLeft className="w-4 h-4 text-[#0A7E3E]" />
                <span>Deposit funds</span>
              </button>
              <button
                type="button"
                onClick={() => setWithdrawOpen(true)}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#3D3633] hover:bg-[#FAF8F6] cursor-pointer"
              >
                <ArrowUpRight className="w-4 h-4 text-[#D71E28]" />
                <span>Withdraw funds</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadCsv()}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#3D3633] hover:bg-[#FAF8F6] cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#5A469B]" />
                <span>Download CSV</span>
              </button>
              <button
                type="button"
                onClick={() => setResetOpen(true)}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#6E6663] hover:bg-[#FAF8F6] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restore defaults</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4DFDA] px-2 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#D71E28] text-white grid place-items-center text-xs font-bold shrink-0">
                MS
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#171413] truncate">
                  Mark Sylvester
                </div>
                <div className="text-xs text-[#6E6663] truncate">Checking ••••4821</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onSignOff}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#3D3633] border border-[#E4DFDA] rounded-full hover:bg-[#FAF8F6] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign off</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 lg:pb-10">
        {/* Warm-Stone Geometric Greeting Header (Source of Truth) */}
        <header className="relative overflow-hidden bg-gradient-to-br from-[#EDE6DF] via-[#E5DDD5] to-[#DCD1C7]">
          {/* Subtle Faceted Diamond Backdrop Pattern */}
          <div
            className="absolute inset-0 opacity-35 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(135deg, rgba(255,255,255,0.45) 25%, transparent 25%), linear-gradient(225deg, rgba(255,255,255,0.3) 25%, transparent 25%), linear-gradient(45deg, rgba(168,154,142,0.12) 25%, transparent 25%)',
              backgroundSize: '140px 140px',
            }}
          />

          <div className="relative max-w-[1140px] mx-auto px-4 sm:px-8 pt-4 pb-10 lg:pb-6 sm:pt-6">
            {/* Top Utility Row: Need help? search + Bell + Sign off */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                className="flex items-center gap-2.5 bg-white/95 hover:bg-white border border-[#DED5CC] rounded-full px-3.5 py-2 text-sm text-[#5C5552] shadow-xs w-full max-w-[230px] sm:max-w-[300px] text-left transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4 text-[#6E6663] shrink-0" />
                <span className="truncate">Need help?</span>
              </button>

              <div className="flex items-center gap-3 sm:gap-4 shrink-0 relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="p-2 text-[#231F1E] hover:bg-black/5 rounded-full transition-colors cursor-pointer"
                  aria-label="Account notifications"
                  aria-expanded={notifOpen}
                >
                  <Bell className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={onSignOff}
                  className="text-sm font-medium text-[#231F1E] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Sign off
                </button>

                {notifOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setNotifOpen(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 top-11 w-72 sm:w-80 bg-white border border-[#E4DFDA] rounded-2xl shadow-xl p-4 z-30">
                      <div className="flex items-center justify-between pb-2.5 border-b border-[#F0ECE8]">
                        <span className="text-sm font-semibold text-[#171413]">Notifications</span>
                        <button
                          type="button"
                          onClick={() => setNotifOpen(false)}
                          className="text-xs text-[#6E6663] hover:text-[#171413] cursor-pointer"
                        >
                          Close
                        </button>
                      </div>
                      <div className="divide-y divide-[#F0ECE8] text-xs">
                        <div className="py-2.5">
                          <div className="font-semibold text-[#171413]">
                            FICO® Score updated to 820
                          </div>
                          <div className="text-[#6E6663] mt-0.5">
                            Up 20 points · Dec 10, 2026
                          </div>
                        </div>
                        <div className="py-2.5">
                          <div className="font-semibold text-[#171413]">
                            Latest activity posted
                          </div>
                          <div className="text-[#6E6663] mt-0.5 truncate">
                            {state.tx[0]?.desc || 'Everyday Checking ••••4821'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Greeting Line + Contextual Back/Tab Title */}
            <div className="mt-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-[32px] font-normal tracking-tight text-[#171413] leading-tight">
                  {greeting}
                </h1>
                {activeTab !== 'summary' && (
                  <div className="mt-1.5 flex items-center gap-2 text-xs sm:text-sm text-[#5C5552]">
                    <button
                      type="button"
                      onClick={() => selectTab('summary')}
                      className="font-medium text-[#5A469B] hover:underline cursor-pointer"
                    >
                      Accounts
                    </button>
                    <span aria-hidden="true">/</span>
                    <span className="font-semibold text-[#171413]">
                      {navItems.find((n) => n.id === activeTab)?.label}
                    </span>
                  </div>
                )}
              </div>

              {/* Desktop sub-nav pills for quick switching */}
              <div className="hidden lg:flex items-center gap-2">
                {activeTab !== 'summary' && (
                  <button
                    type="button"
                    onClick={() => selectTab('summary')}
                    className="px-4 py-1.5 text-xs font-semibold text-[#171413] bg-white/80 hover:bg-white border border-[#DED5CC] rounded-full cursor-pointer"
                  >
                    Back to Accounts
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Curved App Sheet Body */}
        <main className="relative z-10 -mt-5 lg:mt-0 rounded-t-[24px] lg:rounded-none bg-[#F5F2EE] flex-1 max-w-[1140px] w-full mx-auto px-4 sm:px-8 pt-5 sm:pt-7">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'summary' && (
              <AccountSummary
                state={state}
                transactionsWithBalance={transactionsWithBalance}
                onNavigateTab={selectTab}
                onOpenDeposit={() => setDepositOpen(true)}
                onOpenWithdraw={() => setWithdrawOpen(true)}
                onDownloadCsv={() => handleDownloadCsv()}
                onRequestReset={() => setResetOpen(true)}
                onNotify={showToast}
              />
            )}

            {activeTab === 'activity' && (
              <AccountActivity
                balance={state.balance}
                transactions={transactionsWithBalance}
                onOpenDeposit={() => setDepositOpen(true)}
                onOpenWithdraw={() => setWithdrawOpen(true)}
                onDownloadCsv={(filteredRows) => handleDownloadCsv(filteredRows)}
              />
            )}

            {(activeTab === 'transfer' || activeTab === 'billpay') && (
              <TransferPayView
                mode={activeTab}
                state={state}
                onExecuteTransfer={handleExecuteTransfer}
                onExecuteBillPay={handleExecuteBillPay}
              />
            )}
          </motion.div>
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (5-Tab Source of Truth, Frosted App Bar) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4DFDA] h-16 px-2 grid grid-cols-5 items-center shadow-[0_-4px_16px_rgba(23,20,19,0.06)]"
      >
        <button
          type="button"
          onClick={() => selectTab('summary')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium cursor-pointer ${
            activeTab === 'summary' ? 'text-[#D71E28] font-semibold' : 'text-[#5C5552]'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="truncate">Accounts</span>
        </button>

        <button
          type="button"
          onClick={() => setDepositOpen(true)}
          className="flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium text-[#5C5552] hover:text-[#171413] cursor-pointer"
        >
          <ArrowDownLeft className="w-5 h-5" />
          <span className="truncate">Deposit</span>
        </button>

        <button
          type="button"
          onClick={() => selectTab('transfer')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium cursor-pointer ${
            activeTab === 'transfer' || activeTab === 'billpay'
              ? 'text-[#D71E28] font-semibold'
              : 'text-[#5C5552]'
          }`}
        >
          <ArrowLeftRight className="w-5 h-5" />
          <span className="truncate">Pay &amp; Transfer</span>
        </button>

        <button
          type="button"
          onClick={() => selectTab('activity')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium cursor-pointer ${
            activeTab === 'activity' ? 'text-[#D71E28] font-semibold' : 'text-[#5C5552]'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span className="truncate">Activity</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium text-[#5C5552] hover:text-[#171413] cursor-pointer"
        >
          <Menu className="w-5 h-5" />
          <span className="truncate">Menu</span>
        </button>
      </nav>

      {/* Mobile "Menu" Sheet Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden flex items-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-2xl p-5 pb-8 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E4DFDA]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#D71E28] text-white grid place-items-center text-xs font-bold">
                  MS
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#171413]">Mark Sylvester</div>
                  <div className="text-xs text-[#6E6663]">Everyday Checking ••••4821</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-[#6E6663] hover:text-[#171413] cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1 text-sm">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setWithdrawOpen(true);
                }}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-[#FAF8F6] text-left font-medium text-[#171413] cursor-pointer"
              >
                <ArrowUpRight className="w-4 h-4 text-[#D71E28]" />
                <span>Withdraw funds</span>
              </button>
              <button
                type="button"
                onClick={() => selectTab('billpay')}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-[#FAF8F6] text-left font-medium text-[#171413] cursor-pointer"
              >
                <Receipt className="w-4 h-4 text-[#5A469B]" />
                <span>Bill Pay</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleDownloadCsv();
                }}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-[#FAF8F6] text-left font-medium text-[#171413] cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#6E6663]" />
                <span>Download statement (CSV)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onBackHome();
                }}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-[#FAF8F6] text-left font-medium text-[#171413] cursor-pointer"
              >
                <Home className="w-4 h-4 text-[#6E6663]" />
                <span>Wells Fargo Home</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setResetOpen(true);
                }}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-[#FAF8F6] text-left font-medium text-[#D71E28] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restore account defaults</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onSignOff}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-[#171413] border border-[#C9C1BC] rounded-full cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign off</span>
            </button>
          </div>
        </div>
      )}

      {/* Need Help / Quick Search Modal */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-start justify-center p-4 pt-16 sm:pt-24"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="bg-white border border-[#E4DFDA] rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-[#E4DFDA] pb-3">
              <Search className="w-4 h-4 text-[#6E6663]" />
              <input
                type="text"
                autoFocus
                value={helpQuery}
                onChange={(e) => setHelpQuery(e.target.value)}
                placeholder="Search transactions, routing number, or actions..."
                className="flex-1 text-sm text-[#171413] outline-none bg-transparent placeholder:text-[#8C837E]"
              />
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="p-1 text-[#6E6663] hover:text-[#171413] cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-[#6E6663]">Quick links</div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setHelpOpen(false);
                    setDepositOpen(true);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#FAF8F6] hover:bg-[#F3EFEA] border border-[#E4DFDA] rounded-full cursor-pointer"
                >
                  Deposit funds
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHelpOpen(false);
                    setWithdrawOpen(true);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#FAF8F6] hover:bg-[#F3EFEA] border border-[#E4DFDA] rounded-full cursor-pointer"
                >
                  Withdraw funds
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHelpOpen(false);
                    selectTab('transfer');
                  }}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#FAF8F6] hover:bg-[#F3EFEA] border border-[#E4DFDA] rounded-full cursor-pointer"
                >
                  Transfer money
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHelpOpen(false);
                    showToast('Routing number: 121000248');
                  }}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#FAF8F6] hover:bg-[#F3EFEA] border border-[#E4DFDA] rounded-full cursor-pointer"
                >
                  Routing 121000248
                </button>
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#F0ECE8]">
              <div className="text-xs font-medium text-[#6E6663]">Matching transactions</div>
              {quickSearchResults.length === 0 ? (
                <p className="text-xs text-[#6E6663] py-2">No matching transactions found.</p>
              ) : (
                <div className="divide-y divide-[#F0ECE8]">
                  {quickSearchResults.map((tx) => (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => {
                        setHelpOpen(false);
                        selectTab('activity');
                      }}
                      className="w-full py-2 flex items-center justify-between gap-3 text-left hover:bg-[#FAF8F6] px-1 rounded cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#171413] truncate">{tx.desc}</div>
                        <div className="text-[11px] text-[#6E6663] tabular-nums">
                          {formatShortDate(tx.d)} · {tx.cat}
                        </div>
                      </div>
                      <div
                        className={`text-xs font-semibold tabular-nums shrink-0 ${
                          tx.amt > 0 ? 'text-[#0A7E3E]' : 'text-[#171413]'
                        }`}
                      >
                        {tx.amt > 0 ? '+' : '-'}
                        {formatMoney(Math.abs(tx.amt))}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <DepositModal
        open={depositOpen}
        onClose={() => setDepositOpen(false)}
        onConfirm={handleDepositConfirm}
      />

      <WithdrawModal
        open={withdrawOpen}
        balance={state.balance}
        onClose={() => setWithdrawOpen(false)}
        onConfirm={handleWithdrawConfirm}
      />

      <ResetConfirmModal
        open={resetOpen}
        onCancel={() => setResetOpen(false)}
        onConfirm={handleConfirmReset}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#171413] text-white text-sm font-medium px-5 py-3 rounded-full shadow-lg"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
};
