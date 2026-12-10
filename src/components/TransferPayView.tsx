import React, { useState } from 'react';
import { ArrowRight, Building2, CheckCircle2, CreditCard, Loader2, User } from 'lucide-react';
import { BankingState } from '../types/banking';
import { formatMoney } from '../data/seed';

export interface TransferPayload {
  from: 'checking' | 'savings';
  recipientName: string;
  bankName: string;
  accountNumber: string;
  amount: number;
  memo: string;
}

interface TransferViewProps {
  mode: 'transfer' | 'billpay';
  state: BankingState;
  onExecuteTransfer: (payload: TransferPayload) => void;
  onExecuteBillPay: (payee: string, amount: number, deliverDate: string) => void;
}

const PRESET_PAYEES = [
  'Cascade Mortgage Co',
  'Lumen Electric Utilities',
  'Coastal Dental Group',
  'Meridian Municipal Water',
];

const QUICK_AMOUNTS = [500, 1000, 5000, 10000];

export const TransferPayView: React.FC<TransferViewProps> = ({
  mode,
  state,
  onExecuteTransfer,
  onExecuteBillPay,
}) => {
  // Transfer state
  const [fromAcct, setFromAcct] = useState<'checking' | 'savings'>('checking');
  const [recipientName, setRecipientName] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [transferAmt, setTransferAmt] = useState('');
  const [transferMemo, setTransferMemo] = useState('');
  const [transferErr, setTransferErr] = useState('');
  const [transferStep, setTransferStep] = useState<'form' | 'review' | 'done'>('form');
  const [processing, setProcessing] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<TransferPayload | null>(null);

  // Bill pay state
  const [payee, setPayee] = useState(PRESET_PAYEES[0]);
  const [customPayee, setCustomPayee] = useState('');
  const [billAmt, setBillAmt] = useState('');
  const [billDate, setBillDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [billErr, setBillErr] = useState('');
  const [billDoneMsg, setBillDoneMsg] = useState('');

  const availableFromBalance =
    fromAcct === 'checking' ? state.balance : state.savingsBalance;

  const parsedTransferAmt = parseFloat(transferAmt) || 0;
  const roundedTransferAmt = +parsedTransferAmt.toFixed(2);
  const cleanAccountDigits = accountNumber.replace(/\s+/g, '');
  const maskedAccount =
    cleanAccountDigits.length >= 4
      ? `••••${cleanAccountDigits.slice(-4)}`
      : cleanAccountDigits;

  const handleReviewTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    setTransferErr('');

    if (!recipientName.trim()) {
      setTransferErr('Please enter the account holder name.');
      return;
    }
    if (!bankName.trim()) {
      setTransferErr('Please enter the bank name.');
      return;
    }
    if (!cleanAccountDigits || cleanAccountDigits.length < 4) {
      setTransferErr('Please enter a valid account number (at least 4 digits).');
      return;
    }
    if (!roundedTransferAmt || roundedTransferAmt <= 0) {
      setTransferErr('Enter a transfer amount greater than $0.00.');
      return;
    }
    if (roundedTransferAmt > availableFromBalance) {
      setTransferErr(
        `Amount exceeds available balance of ${formatMoney(availableFromBalance)}.`
      );
      return;
    }

    setTransferStep('review');
  };

  const handleConfirmTransfer = () => {
    setProcessing(true);
    const payload: TransferPayload = {
      from: fromAcct,
      recipientName: recipientName.trim(),
      bankName: bankName.trim(),
      accountNumber: cleanAccountDigits,
      amount: roundedTransferAmt,
      memo: transferMemo.trim(),
    };

    setTimeout(() => {
      onExecuteTransfer(payload);
      setLastReceipt(payload);
      setProcessing(false);
      setTransferStep('done');
    }, 500);
  };

  const handleResetTransferForm = () => {
    setRecipientName('');
    setBankName('');
    setAccountNumber('');
    setTransferAmt('');
    setTransferMemo('');
    setTransferErr('');
    setLastReceipt(null);
    setTransferStep('form');
  };

  const handleBillPay = (e: React.FormEvent) => {
    e.preventDefault();
    setBillErr('');
    setBillDoneMsg('');
    const targetPayee = payee === '__custom' ? customPayee.trim() : payee;
    if (!targetPayee) {
      setBillErr('Enter a payee name.');
      return;
    }
    const amt = parseFloat(billAmt);
    if (!amt || amt <= 0) {
      setBillErr('Enter a payment amount greater than $0.00.');
      return;
    }
    if (amt > state.balance) {
      setBillErr(`Payment exceeds Everyday Checking balance of ${formatMoney(state.balance)}.`);
      return;
    }
    const rounded = +amt.toFixed(2);
    onExecuteBillPay(targetPayee, rounded, billDate);
    setBillAmt('');
    setCustomPayee('');
    setBillDoneMsg(`Scheduled payment of ${formatMoney(rounded)} to ${targetPayee}.`);
  };

  if (mode === 'transfer') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        <section className="lg:col-span-7 bg-white border border-[#EAE4DE] rounded-2xl p-5 sm:p-8 shadow-[0_2px_10px_rgba(23,20,19,0.04)]">
          {transferStep === 'form' && (
            <>
              <h2 className="font-serif text-2xl font-semibold text-[#171413]">
                Transfer money
              </h2>
              <p className="text-sm text-[#6E6663] mt-1">
                Enter the recipient details, bank name, and account number to send funds.
              </p>

              <form onSubmit={handleReviewTransfer} className="mt-6 space-y-5" noValidate>
                {/* Custom Account Cards (Replaces Native Select) */}
                <div>
                  <span className="block text-sm font-medium text-[#3D3633] mb-2">
                    From account
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setFromAcct('checking');
                        if (transferErr) setTransferErr('');
                      }}
                      className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                        fromAcct === 'checking'
                          ? 'border-[#D71E28] bg-[#FFFBFB] ring-1 ring-[#D71E28]'
                          : 'border-[#E4DFDA] bg-[#FAF8F6] hover:border-[#C9C1BC]'
                      }`}
                    >
                      <div className="text-xs font-bold tracking-[0.04em] text-[#171413] uppercase">
                        Everyday Checking ...4821
                      </div>
                      <div className="text-lg font-light text-[#171413] tabular-nums mt-1">
                        {formatMoney(state.balance)}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setFromAcct('savings');
                        if (transferErr) setTransferErr('');
                      }}
                      className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                        fromAcct === 'savings'
                          ? 'border-[#D71E28] bg-[#FFFBFB] ring-1 ring-[#D71E28]'
                          : 'border-[#E4DFDA] bg-[#FAF8F6] hover:border-[#C9C1BC]'
                      }`}
                    >
                      <div className="text-xs font-bold tracking-[0.04em] text-[#171413] uppercase">
                        Way2Save ...7714
                      </div>
                      <div className="text-lg font-light text-[#171413] tabular-nums mt-1">
                        {formatMoney(state.savingsBalance)}
                      </div>
                    </button>
                  </div>
                </div>

                {/* Recipient Name, Bank Name & Account Number */}
                <div className="space-y-4 pt-1">
                  <div>
                    <label
                      htmlFor="tr-name"
                      className="block text-sm font-medium text-[#3D3633] mb-1.5"
                    >
                      Account holder name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#8C837E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="tr-name"
                        type="text"
                        value={recipientName}
                        onChange={(e) => {
                          setRecipientName(e.target.value);
                          if (transferErr) setTransferErr('');
                        }}
                        placeholder="Enter full name"
                        className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#C9C1BC] text-sm sm:text-base text-[#171413] bg-white placeholder:text-[#A8A09B]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="tr-bank"
                        className="block text-sm font-medium text-[#3D3633] mb-1.5"
                      >
                        Bank name
                      </label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-[#8C837E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="tr-bank"
                          type="text"
                          value={bankName}
                          onChange={(e) => {
                            setBankName(e.target.value);
                            if (transferErr) setTransferErr('');
                          }}
                          placeholder="e.g. Chase, Bank of America"
                          className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#C9C1BC] text-sm sm:text-base text-[#171413] bg-white placeholder:text-[#A8A09B]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="tr-acct"
                        className="block text-sm font-medium text-[#3D3633] mb-1.5"
                      >
                        Account number
                      </label>
                      <div className="relative">
                        <CreditCard className="w-4 h-4 text-[#8C837E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="tr-acct"
                          type="text"
                          inputMode="numeric"
                          value={accountNumber}
                          onChange={(e) => {
                            const cleaned = e.target.value.replace(/[^\d\s-]/g, '');
                            setAccountNumber(cleaned);
                            if (transferErr) setTransferErr('');
                          }}
                          placeholder="Enter account number"
                          className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#C9C1BC] text-sm sm:text-base font-mono text-[#171413] bg-white placeholder:font-sans placeholder:text-[#A8A09B] tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Amount & Memo */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="tr-amt"
                      className="block text-sm font-medium text-[#3D3633] mb-1.5"
                    >
                      Amount (USD)
                    </label>
                    <input
                      id="tr-amt"
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={transferAmt}
                      onChange={(e) => {
                        setTransferAmt(e.target.value);
                        if (transferErr) setTransferErr('');
                      }}
                      placeholder="0.00"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#C9C1BC] text-base text-[#171413] tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="tr-memo"
                      className="block text-sm font-medium text-[#3D3633] mb-1.5"
                    >
                      Memo (optional)
                    </label>
                    <input
                      id="tr-memo"
                      type="text"
                      value={transferMemo}
                      onChange={(e) => setTransferMemo(e.target.value)}
                      placeholder="Note for this transfer"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#C9C1BC] text-sm text-[#171413]"
                    />
                  </div>
                </div>

                {/* Quick Amount Chips */}
                <div className="flex flex-wrap gap-2">
                  {QUICK_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setTransferAmt(String(amt));
                        setTransferErr('');
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-[#FAF8F6] hover:bg-[#F3EFEA] border border-[#E4DFDA] rounded-full text-[#3D3633] tabular-nums cursor-pointer"
                    >
                      {formatMoney(amt).replace('.00', '')}
                    </button>
                  ))}
                </div>

                {transferErr && (
                  <p className="text-sm font-medium text-[#D71E28]">{transferErr}</p>
                )}

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 bg-[#D71E28] hover:bg-[#B01C24] active:scale-[0.99] text-white text-sm font-semibold rounded-full transition-all cursor-pointer"
                >
                  <span>Review Transfer</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </>
          )}

          {transferStep === 'review' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#171413]">
                  Review transfer
                </h2>
                <p className="text-sm text-[#6E6663] mt-1">
                  Confirm the recipient details before sending funds.
                </p>
              </div>

              <div className="bg-[#FAF8F6] border border-[#E4DFDA] rounded-xl p-4 sm:p-5 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#6E6663]">From account</span>
                  <span className="font-medium text-[#171413]">
                    {fromAcct === 'checking'
                      ? 'Everyday Checking ••••4821'
                      : 'Way2Save ••••7714'}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#6E6663]">Recipient name</span>
                  <span className="font-medium text-[#171413]">{recipientName.trim()}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#6E6663]">Bank name</span>
                  <span className="font-medium text-[#171413]">{bankName.trim()}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#6E6663]">Account number</span>
                  <span className="font-mono font-medium text-[#171413] tabular-nums">
                    {cleanAccountDigits}
                  </span>
                </div>
                {transferMemo.trim() && (
                  <div className="flex justify-between gap-4">
                    <span className="text-[#6E6663]">Memo</span>
                    <span className="text-[#171413]">{transferMemo.trim()}</span>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <span className="text-[#6E6663]">Transfer fee</span>
                  <span className="font-medium text-[#171413] tabular-nums">$0.00</span>
                </div>
                <div className="pt-3 border-t border-[#E4DFDA] flex justify-between gap-4 font-semibold text-base text-[#171413]">
                  <span>Total transfer</span>
                  <span className="tabular-nums">{formatMoney(roundedTransferAmt)}</span>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-1">
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => setTransferStep('form')}
                  className="px-5 py-2.5 text-sm font-semibold text-[#3D3633] border border-[#C9C1BC] rounded-full hover:bg-[#FAF8F6] cursor-pointer disabled:opacity-50"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={processing}
                  onClick={handleConfirmTransfer}
                  className="inline-flex items-center gap-2 px-7 py-2.5 text-sm font-semibold text-white bg-[#D71E28] hover:bg-[#B01C24] rounded-full cursor-pointer disabled:opacity-70"
                >
                  {processing && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{processing ? 'Sending...' : 'Send Transfer'}</span>
                </button>
              </div>
            </div>
          )}

          {transferStep === 'done' && lastReceipt && (
            <div className="space-y-5">
              <div className="flex items-center gap-2.5 text-[#0A7E3E]">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <h2 className="font-serif text-2xl font-semibold text-[#171413]">
                  Transfer sent
                </h2>
              </div>

              <div className="bg-[#FAF8F6] border border-[#E4DFDA] rounded-xl p-4 sm:p-5 space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#6E6663]">Recipient</span>
                  <span className="font-semibold text-[#171413]">
                    {lastReceipt.recipientName}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#6E6663]">Destination bank</span>
                  <span className="text-[#171413]">
                    {lastReceipt.bankName} ({maskedAccount})
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#6E6663]">From account</span>
                  <span className="text-[#171413]">
                    {lastReceipt.from === 'checking'
                      ? 'Everyday Checking ••••4821'
                      : 'Way2Save ••••7714'}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-[#E4DFDA] flex justify-between gap-4 font-semibold text-base text-[#171413]">
                  <span>Amount sent</span>
                  <span className="tabular-nums">{formatMoney(lastReceipt.amount)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetTransferForm}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#D71E28] hover:bg-[#B01C24] rounded-full cursor-pointer"
              >
                Make another transfer
              </button>
            </div>
          )}
        </section>

        <aside className="lg:col-span-5 bg-white border border-[#EAE4DE] rounded-2xl p-6 space-y-4 self-start shadow-[0_2px_10px_rgba(23,20,19,0.04)]">
          <h3 className="font-serif text-lg font-semibold text-[#171413]">Your balances</h3>
          <div className="divide-y divide-[#F0ECE8] text-sm">
            <div className="py-3 flex justify-between gap-4">
              <span className="text-[#5C5552]">Everyday Checking ••••4821</span>
              <span className="font-semibold text-[#171413] tabular-nums">
                {formatMoney(state.balance)}
              </span>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <span className="text-[#5C5552]">Way2Save ••••7714</span>
              <span className="font-semibold text-[#171413] tabular-nums">
                {formatMoney(state.savingsBalance)}
              </span>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <span className="text-[#5C5552]">Active Cash Card ••••3390</span>
              <span className="font-semibold text-[#171413] tabular-nums">
                {formatMoney(state.creditBalance)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
      <section className="lg:col-span-7 bg-white border border-[#EAE4DE] rounded-2xl p-5 sm:p-8 shadow-[0_2px_10px_rgba(23,20,19,0.04)]">
        <h2 className="font-serif text-2xl font-semibold text-[#171413]">Pay a bill</h2>
        <p className="text-sm text-[#6E6663] mt-1">
          Payments are debited from Everyday Checking ••••4821 ({formatMoney(state.balance)} available).
        </p>

        <form onSubmit={handleBillPay} className="mt-6 space-y-5">
          <div>
            <span className="block text-sm font-medium text-[#3D3633] mb-2">Select payee</span>
            <div className="flex flex-wrap gap-2">
              {PRESET_PAYEES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPayee(p)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-xl border transition-all cursor-pointer ${
                    payee === p
                      ? 'border-[#D71E28] bg-[#FFFBFB] text-[#D71E28] font-semibold'
                      : 'border-[#E4DFDA] bg-[#FAF8F6] text-[#3D3633] hover:border-[#C9C1BC]'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPayee('__custom')}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-xl border transition-all cursor-pointer ${
                  payee === '__custom'
                    ? 'border-[#D71E28] bg-[#FFFBFB] text-[#D71E28] font-semibold'
                    : 'border-[#E4DFDA] bg-[#FAF8F6] text-[#3D3633] hover:border-[#C9C1BC]'
                }`}
              >
                + Other payee
              </button>
            </div>
          </div>

          {payee === '__custom' && (
            <div>
              <label htmlFor="bp-custom" className="block text-sm font-medium text-[#3D3633] mb-1.5">
                Payee name
              </label>
              <input
                id="bp-custom"
                type="text"
                value={customPayee}
                onChange={(e) => setCustomPayee(e.target.value)}
                placeholder="e.g. Pacific Gas & Electric"
                className="w-full h-11 px-3.5 rounded-xl border border-[#C9C1BC] text-sm text-[#171413]"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="bp-amt" className="block text-sm font-medium text-[#3D3633] mb-1.5">
                Payment amount (USD)
              </label>
              <input
                id="bp-amt"
                type="number"
                min="0.01"
                step="0.01"
                value={billAmt}
                onChange={(e) => {
                  setBillAmt(e.target.value);
                  if (billErr) setBillErr('');
                }}
                placeholder="0.00"
                className="w-full h-11 px-3.5 rounded-xl border border-[#C9C1BC] text-base text-[#171413] tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="bp-date" className="block text-sm font-medium text-[#3D3633] mb-1.5">
                Deliver by
              </label>
              <input
                id="bp-date"
                type="date"
                value={billDate}
                onChange={(e) => setBillDate(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#C9C1BC] text-sm text-[#171413] tabular-nums"
              />
            </div>
          </div>

          {billErr && <p className="text-sm font-medium text-[#D71E28]">{billErr}</p>}

          {billDoneMsg && (
            <div className="p-4 rounded-xl bg-[#F1F9F4] border border-[#CBE7D5] flex items-start gap-2.5 text-sm text-[#0A7E3E]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{billDoneMsg}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 bg-[#D71E28] hover:bg-[#B01C24] text-white text-sm font-semibold rounded-full transition-colors cursor-pointer"
          >
            <span>Send Payment</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </section>

      <aside className="lg:col-span-5 bg-white border border-[#EAE4DE] rounded-2xl p-6 space-y-3 self-start shadow-[0_2px_10px_rgba(23,20,19,0.04)]">
        <h3 className="font-serif text-lg font-semibold text-[#171413]">Bill Pay notes</h3>
        <p className="text-sm text-[#5C5552] leading-relaxed">
          Electronic bill payments post directly to your Everyday Checking ledger with no extra service fee.
        </p>
        <div className="pt-3 border-t border-[#F0ECE8] text-xs text-[#6E6663] space-y-1.5">
          <div>Cascade Mortgage Co · Typical recurring $4,285.00</div>
          <div>Lumen Electric Utilities · Typical bill ~$412.66</div>
        </div>
      </aside>
    </div>
  );
};
