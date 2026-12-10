import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, X } from 'lucide-react';
import { WITHDRAWAL_FEE, formatMoney } from '../data/seed';

interface DepositModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (amount: number, method: string) => number;
}

const DEPOSIT_METHODS = [
  'Mobile check deposit',
  'External transfer (ACH)',
  'Cash at branch',
  'Incoming wire',
];

const QUICK_AMOUNTS = [500, 1000, 5000, 25000];

export const DepositModal: React.FC<DepositModalProps> = ({ open, onClose, onConfirm }) => {
  const [step, setStep] = useState<'form' | 'review' | 'done'>('form');
  const [amountStr, setAmountStr] = useState('');
  const [method, setMethod] = useState(DEPOSIT_METHODS[0]);
  const [err, setErr] = useState('');
  const [processing, setProcessing] = useState(false);
  const [newBalance, setNewBalance] = useState<number | null>(null);

  if (!open) return null;

  const parsedAmount = parseFloat(amountStr) || 0;
  const roundedAmount = +parsedAmount.toFixed(2);

  const resetAndClose = () => {
    setStep('form');
    setAmountStr('');
    setErr('');
    setProcessing(false);
    setNewBalance(null);
    onClose();
  };

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roundedAmount || roundedAmount <= 0) {
      setErr('Enter an amount greater than $0.00.');
      return;
    }
    setErr('');
    setStep('review');
  };

  const handleSubmit = () => {
    setProcessing(true);
    setTimeout(() => {
      const updated = onConfirm(roundedAmount, method);
      setNewBalance(updated);
      setProcessing(false);
      setStep('done');
    }, 550);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
      onClick={resetAndClose}
    >
      <div
        className="bg-white border border-[#E4DFDA] rounded-t-2xl sm:rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl relative max-h-[92vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dep-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[#D6CEC6] rounded-full mx-auto mb-4 sm:hidden" aria-hidden="true" />
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute right-4 top-4 p-1.5 text-[#6E6663] hover:text-[#171413] cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {step === 'form' && (
          <form onSubmit={handleReview} className="space-y-5">
            <div>
              <h2 id="dep-modal-title" className="font-serif text-2xl font-semibold text-[#171413]">
                Deposit funds
              </h2>
              <p className="text-sm text-[#6E6663] mt-1">Into Everyday Checking ••••4821</p>
            </div>

            <div>
              <label htmlFor="dep-amt" className="block text-sm font-medium text-[#3D3633] mb-1.5">
                Amount (USD)
              </label>
              <input
                id="dep-amt"
                type="number"
                min="0.01"
                step="0.01"
                autoFocus
                value={amountStr}
                onChange={(e) => {
                  setAmountStr(e.target.value);
                  if (err) setErr('');
                }}
                placeholder="0.00"
                className="w-full h-11 px-3.5 rounded-md border border-[#C9C1BC] text-base text-[#171413] tabular-nums"
              />
              {err && <p className="text-xs font-medium text-[#D71E28] mt-1.5">{err}</p>}

              <div className="mt-2.5 flex flex-wrap gap-2">
                {QUICK_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setAmountStr(String(amt));
                      setErr('');
                    }}
                    className="px-3 py-1 text-xs font-medium bg-[#FAF8F6] hover:bg-[#F3EFEA] border border-[#E4DFDA] rounded-md text-[#3D3633] tabular-nums cursor-pointer"
                  >
                    +{formatMoney(amt).replace('.00', '')}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="dep-method" className="block text-sm font-medium text-[#3D3633] mb-1.5">
                Deposit method
              </label>
              <select
                id="dep-method"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full h-11 px-3 rounded-md border border-[#C9C1BC] text-sm text-[#171413] bg-white"
              >
                {DEPOSIT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-5 py-2.5 text-sm font-semibold text-[#3D3633] border border-[#C9C1BC] rounded-full hover:bg-[#FAF8F6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#D71E28] hover:bg-[#B01C24] rounded-full cursor-pointer"
              >
                Continue
              </button>
            </div>
          </form>
        )}

        {step === 'review' && (
          <div className="space-y-5">
            <h2 id="dep-modal-title" className="font-serif text-2xl font-semibold text-[#171413]">
              Review your deposit
            </h2>

            <div className="bg-[#FAF8F6] border border-[#E4DFDA] rounded-lg p-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6663]">To</span>
                <span className="font-medium text-[#171413]">Everyday Checking ••••4821</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6663]">Method</span>
                <span className="font-medium text-[#171413]">{method}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6663]">Fee</span>
                <span className="font-medium text-[#171413] tabular-nums">$0.00</span>
              </div>
              <div className="pt-2.5 border-t border-[#E4DFDA] flex justify-between gap-4 font-semibold text-[#171413]">
                <span>Total deposit</span>
                <span className="tabular-nums">{formatMoney(roundedAmount)}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                disabled={processing}
                onClick={() => setStep('form')}
                className="px-5 py-2.5 text-sm font-semibold text-[#3D3633] border border-[#C9C1BC] rounded-full hover:bg-[#FAF8F6] cursor-pointer disabled:opacity-50"
              >
                Back
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#D71E28] hover:bg-[#B01C24] rounded-full cursor-pointer disabled:opacity-70"
              >
                {processing && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{processing ? 'Processing' : 'Deposit'}</span>
              </button>
            </div>
          </div>
        )}

        {step === 'done' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2.5 text-[#0A7E3E]">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <h2 id="dep-modal-title" className="font-serif text-2xl font-semibold text-[#171413]">
                Deposit complete
              </h2>
            </div>

            <div className="bg-[#FAF8F6] border border-[#E4DFDA] rounded-lg p-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6663]">Amount deposited</span>
                <span className="font-semibold text-[#0A7E3E] tabular-nums">
                  +{formatMoney(roundedAmount)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6663]">Method</span>
                <span className="text-[#171413]">{method}</span>
              </div>
              <div className="pt-2.5 border-t border-[#E4DFDA] flex justify-between gap-4 font-semibold text-[#171413]">
                <span>New available balance</span>
                <span className="tabular-nums">
                  {newBalance !== null ? formatMoney(newBalance) : ''}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#6E6663]">
              Funds are available immediately in your Everyday Checking account.
            </p>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#D71E28] hover:bg-[#B01C24] rounded-full cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export interface WithdrawPayload {
  amount: number;
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
}

interface WithdrawModalProps {
  open: boolean;
  balance: number;
  onClose: () => void;
  onConfirm?: (payload: WithdrawPayload) => number;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  open,
  balance,
  onClose,
}) => {
  const [step, setStep] = useState<'form' | 'blocked'>('form');
  const [amountStr, setAmountStr] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [err, setErr] = useState('');
  const [processing, setProcessing] = useState(false);

  if (!open) return null;

  const parsedAmount = parseFloat(amountStr) || 0;
  const roundedAmount = +parsedAmount.toFixed(2);
  const totalDebit = +(roundedAmount + WITHDRAWAL_FEE).toFixed(2);
  const cleanAccountDigits = accountNumber.replace(/\s+/g, '');

  const resetAndClose = () => {
    setStep('form');
    setAmountStr('');
    setAccountHolderName('');
    setBankName('');
    setAccountNumber('');
    setErr('');
    setProcessing(false);
    onClose();
  };

  const handleSubmitWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roundedAmount || roundedAmount <= 0) {
      setErr('Enter an amount greater than $0.00.');
      return;
    }
    if (totalDebit > balance) {
      setErr(
        `Amount plus the ${formatMoney(WITHDRAWAL_FEE)} Tax and service charge exceeds your available balance of ${formatMoney(balance)}.`
      );
      return;
    }
    if (!accountHolderName.trim()) {
      setErr('Please enter your name.');
      return;
    }
    if (!bankName.trim()) {
      setErr('Please enter your bank name.');
      return;
    }
    if (!cleanAccountDigits || cleanAccountDigits.length < 4) {
      setErr('Please enter a valid account number (at least 4 digits).');
      return;
    }
    setErr('');
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setStep('blocked');
    }, 500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
      onClick={resetAndClose}
    >
      <div
        className="bg-white border border-[#E4DFDA] rounded-t-2xl sm:rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl relative max-h-[92vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wd-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[#D6CEC6] rounded-full mx-auto mb-4 sm:hidden" aria-hidden="true" />
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute right-4 top-4 p-1.5 text-[#6E6663] hover:text-[#171413] cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {step === 'form' && (
          <form onSubmit={handleSubmitWithdrawal} className="space-y-4" noValidate>
            <div>
              <h2 id="wd-modal-title" className="font-serif text-2xl font-semibold text-[#171413]">
                Withdraw funds
              </h2>
              <p className="text-sm text-[#6E6663] mt-1">
                From Everyday Checking ••••4821 · Available {formatMoney(balance)}
              </p>
            </div>

            <div className="bg-[#FFF9E6] border border-[#EFE0A8] rounded-xl p-3.5 text-xs text-[#3D3633] leading-relaxed flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#A67800] shrink-0 mt-0.5" />
              <span>
                A <strong>Tax and service charge</strong> of 1% of the opening balance (
                <strong className="tabular-nums">{formatMoney(WITHDRAWAL_FEE)}</strong>) applies to every withdrawal and it should be accounted for in addition to the amount withdrawn.
              </span>
            </div>

            <div>
              <label htmlFor="wd-amt" className="block text-sm font-medium text-[#3D3633] mb-1.5">
                Amount (USD)
              </label>
              <input
                id="wd-amt"
                type="number"
                min="0.01"
                step="0.01"
                autoFocus
                value={amountStr}
                onChange={(e) => {
                  setAmountStr(e.target.value);
                  if (err) setErr('');
                }}
                placeholder="0.00"
                className="w-full h-11 px-3.5 rounded-xl border border-[#C9C1BC] text-base text-[#171413] tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="wd-name" className="block text-sm font-medium text-[#3D3633] mb-1.5">
                Your name
              </label>
              <input
                id="wd-name"
                type="text"
                value={accountHolderName}
                onChange={(e) => {
                  setAccountHolderName(e.target.value);
                  if (err) setErr('');
                }}
                placeholder="Enter full name"
                className="w-full h-11 px-3.5 rounded-xl border border-[#C9C1BC] text-sm sm:text-base text-[#171413] bg-white"
              />
            </div>

            <div>
              <label htmlFor="wd-bank" className="block text-sm font-medium text-[#3D3633] mb-1.5">
                Bank name
              </label>
              <input
                id="wd-bank"
                type="text"
                value={bankName}
                onChange={(e) => {
                  setBankName(e.target.value);
                  if (err) setErr('');
                }}
                placeholder="Enter bank name"
                className="w-full h-11 px-3.5 rounded-xl border border-[#C9C1BC] text-sm sm:text-base text-[#171413] bg-white"
              />
            </div>

            <div>
              <label htmlFor="wd-acct" className="block text-sm font-medium text-[#3D3633] mb-1.5">
                Account number
              </label>
              <input
                id="wd-acct"
                type="text"
                inputMode="numeric"
                value={accountNumber}
                onChange={(e) => {
                  setAccountNumber(e.target.value.replace(/[^\d\s-]/g, ''));
                  if (err) setErr('');
                }}
                placeholder="Enter account number"
                className="w-full h-11 px-3.5 rounded-xl border border-[#C9C1BC] text-sm sm:text-base font-mono text-[#171413] bg-white placeholder:font-sans tabular-nums"
              />
            </div>

            {err && <p className="text-xs font-medium text-[#D71E28]">{err}</p>}

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                disabled={processing}
                onClick={resetAndClose}
                className="px-5 py-2.5 text-sm font-semibold text-[#3D3633] border border-[#C9C1BC] rounded-full hover:bg-[#FAF8F6] cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={processing}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#D71E28] hover:bg-[#B01C24] rounded-full cursor-pointer disabled:opacity-70"
              >
                {processing && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{processing ? 'Processing' : 'Withdraw'}</span>
              </button>
            </div>
          </form>
        )}

        {step === 'blocked' && (
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#D71E28] grid place-items-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 id="wd-modal-title" className="font-serif text-2xl font-semibold text-[#171413]">
                  Withdrawal unavailable
                </h2>
                <p className="text-xs font-semibold text-[#D71E28] mt-0.5">
                  Service charge payment defaulted
                </p>
              </div>
            </div>

            <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-4 text-sm text-[#7F1D1D] leading-relaxed">
              You have defaulted in your required <strong>Tax and service charge</strong> payment (
              <span className="tabular-nums font-semibold">{formatMoney(WITHDRAWAL_FEE)}</span>), so you cannot withdraw funds from Everyday Checking ••••4821 at this time.
            </div>

            <div className="bg-[#FAF8F6] border border-[#E4DFDA] rounded-xl p-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6663]">Name</span>
                <span className="font-medium text-[#171413]">{accountHolderName.trim()}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6663]">Bank</span>
                <span className="font-medium text-[#171413]">
                  {bankName.trim()} (••••{cleanAccountDigits.slice(-4)})
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6663]">Requested amount</span>
                <span className="font-medium text-[#171413] tabular-nums">
                  {formatMoney(roundedAmount)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6663]">Overdue service charge (1%)</span>
                <span className="font-semibold text-[#D71E28] tabular-nums">
                  {formatMoney(WITHDRAWAL_FEE)}
                </span>
              </div>
              <div className="pt-2.5 border-t border-[#E4DFDA] flex justify-between gap-4 font-semibold text-[#171413]">
                <span>Available balance</span>
                <span className="tabular-nums">{formatMoney(balance)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="px-5 py-2.5 text-sm font-semibold text-[#3D3633] border border-[#C9C1BC] rounded-full hover:bg-[#FAF8F6] cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={resetAndClose}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#171413] hover:bg-[#2F2A28] rounded-full cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface ResetConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  open,
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
      onClick={onCancel}
    >
      <div
        className="bg-white border border-[#E4DFDA] rounded-t-2xl sm:rounded-2xl max-w-md w-full p-6 shadow-2xl relative"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[#D6CEC6] rounded-full mx-auto mb-4 sm:hidden" aria-hidden="true" />
        <h2 className="font-serif text-xl font-semibold text-[#171413]">Restore account defaults?</h2>
        <p className="text-sm text-[#5C5552] mt-2 leading-relaxed">
          This restores Everyday Checking ••••4821 to $850,000.00, resets Savings and Active Cash balances, and restores the original transaction history.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-semibold text-[#3D3633] border border-[#C9C1BC] rounded-full hover:bg-[#FAF8F6] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-5 py-2 text-sm font-semibold text-white bg-[#D71E28] hover:bg-[#B01C24] rounded-full cursor-pointer"
          >
            Restore Defaults
          </button>
        </div>
      </div>
    </div>
  );
};
