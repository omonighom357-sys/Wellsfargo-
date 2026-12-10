import { BankingState, Transaction, TransactionWithBalance } from '../types/banking';

export const DEMO_USERNAME = 'mark sylvester';
export const DEMO_DISPLAY_NAME = 'Mark Sylvester';
export const DEMO_PASSWORD = 'Sylvester123';
export const OPENING_BALANCE = 850000;
export const OPENING_SAVINGS_BALANCE = 64210.08;
export const OPENING_CREDIT_BALANCE = 2884.13;
export const CREDIT_LIMIT = 20000;
export const FEE_RATE = 0.01;
export const WITHDRAWAL_FEE = +(OPENING_BALANCE * FEE_RATE).toFixed(2); // $8,500.00
export const STORAGE_KEY = 'wf_demo_v1';
export const SESSION_KEY = 'wf_signed_in';
export const REMEMBER_KEY = 'wf_remember';

const RAW_SEED: Array<[string, string, string, number]> = [
  ['2026-12-09', 'POS PURCHASE - WHOLE FOODS MKT #10293', 'Groceries', -186.42],
  ['2026-12-05', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-12-03', 'RECURRING PAYMENT - CASCADE MORTGAGE CO', 'Housing', -4285],
  ['2026-11-28', 'POS PURCHASE - ASHWORTH & VALE JEWELERS', 'Shopping', -6820],
  ['2026-11-20', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-11-18', 'WIRE TRANSFER OUT - KESTREL CAPITAL LLC', 'Transfer', -42000],
  ['2026-11-06', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-10-30', 'POS PURCHASE - HARBORLINE TRAVEL', 'Travel', -9840.55],
  ['2026-10-23', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-10-14', 'ONLINE TRANSFER TO SAVINGS - ACCT 7714', 'Transfer', -25000],
  ['2026-10-09', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-10-02', 'RECURRING PAYMENT - CASCADE MORTGAGE CO', 'Housing', -4285],
  ['2026-09-26', 'POS PURCHASE - NORTHGATE HARDWARE', 'Home', -1240.18],
  ['2026-09-22', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-09-15', 'CHECK #1042 CLEARED', 'Checks', -15600],
  ['2026-09-08', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-09-02', 'RECURRING PAYMENT - CASCADE MORTGAGE CO', 'Housing', -4285],
  ['2026-08-27', 'POS PURCHASE - SIERRA OUTFITTERS', 'Shopping', -3120.9],
  ['2026-08-21', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-08-12', 'WIRE TRANSFER OUT - VANTAGE ESCROW SERVICES', 'Transfer', -38500],
  ['2026-08-07', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-08-03', 'RECURRING PAYMENT - CASCADE MORTGAGE CO', 'Housing', -4285],
  ['2026-07-30', 'POS PURCHASE - COASTAL DENTAL GROUP', 'Health', -2480],
  ['2026-07-24', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-07-17', 'ONLINE TRANSFER TO SAVINGS - ACCT 7714', 'Transfer', -25000],
  ['2026-07-10', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-07-02', 'RECURRING PAYMENT - CASCADE MORTGAGE CO', 'Housing', -4285],
  ['2026-06-26', 'POS PURCHASE - ORCHARD & PINE FURNISHINGS', 'Home', -7495.3],
  ['2026-06-19', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-06-15', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES BONUS', 'Income', 45000],
  ['2026-06-09', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-06-02', 'RECURRING PAYMENT - CASCADE MORTGAGE CO', 'Housing', -4285],
  ['2026-05-28', 'POS PURCHASE - LUMEN ELECTRIC UTILITIES', 'Utilities', -412.66],
  ['2026-05-22', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-05-13', 'WIRE TRANSFER OUT - BROOKHAVEN TITLE CO', 'Transfer', -52000],
  ['2026-05-08', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-05-04', 'RECURRING PAYMENT - CASCADE MORTGAGE CO', 'Housing', -4285],
  ['2026-04-24', 'POS PURCHASE - MERIDIAN MEDICAL ASSOC', 'Health', -1875.45],
  ['2026-04-17', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-04-10', 'DIRECT DEPOSIT - IRS TREASURY TAX REFUND', 'Income', 18420],
  ['2026-04-02', 'RECURRING PAYMENT - CASCADE MORTGAGE CO', 'Housing', -4285],
  ['2026-03-27', 'POS PURCHASE - HARBORLINE TRAVEL', 'Travel', -6280],
  ['2026-03-20', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-03-06', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2026-03-02', 'RECURRING PAYMENT - CASCADE MORTGAGE CO', 'Housing', -4285],
  ['2025-12-19', 'POS PURCHASE - ASHWORTH & VALE JEWELERS', 'Shopping', -9450],
  ['2025-12-12', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2025-12-05', 'ONLINE TRANSFER TO SAVINGS - ACCT 7714', 'Transfer', -30000],
  ['2025-11-21', 'WIRE TRANSFER OUT - KESTREL CAPITAL LLC', 'Transfer', -38000],
  ['2025-11-14', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2025-10-17', 'POS PURCHASE - ALPINE MOTORWORKS', 'Auto', -14250],
  ['2025-10-03', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2025-08-22', 'POS PURCHASE - ORCHARD & PINE FURNISHINGS', 'Home', -5890],
  ['2025-08-08', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2025-06-20', 'WIRE TRANSFER OUT - VANTAGE ESCROW SERVICES', 'Transfer', -47500],
  ['2025-06-06', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2025-04-18', 'POS PURCHASE - HARBORLINE TRAVEL', 'Travel', -7420.75],
  ['2025-04-04', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2025-02-14', 'ONLINE TRANSFER TO SAVINGS - ACCT 7714', 'Transfer', -20000],
  ['2025-02-07', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2024-12-13', 'POS PURCHASE - ASHWORTH & VALE JEWELERS', 'Shopping', -8250],
  ['2024-12-06', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2024-10-18', 'WIRE TRANSFER OUT - KESTREL CAPITAL LLC', 'Transfer', -35000],
  ['2024-10-04', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2024-08-16', 'POS PURCHASE - ALPINE MOTORWORKS', 'Auto', -9800],
  ['2024-08-02', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2024-06-21', 'ONLINE TRANSFER TO SAVINGS - ACCT 7714', 'Transfer', -22500],
  ['2024-06-07', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2024-04-19', 'POS PURCHASE - ORCHARD & PINE FURNISHINGS', 'Home', -4850],
  ['2024-04-05', 'DIRECT DEPOSIT - MERIDIAN TECHNOLOGIES PAYROLL', 'Income', 22450],
  ['2024-03-15', 'ACCOUNT OPENED - INITIAL DEPOSIT', 'Deposit', 180000],
  ['2024-03-15', 'POS PURCHASE - HARBORLINE TRAVEL', 'Travel', -3650],
];

export function createSeedState(): BankingState {
  return {
    balance: OPENING_BALANCE,
    savingsBalance: OPENING_SAVINGS_BALANCE,
    creditBalance: OPENING_CREDIT_BALANCE,
    creditLimit: CREDIT_LIMIT,
    tx: RAW_SEED.map(([d, desc, cat, amt], idx) => ({
      id: `seed-${idx}-${d}`,
      d,
      desc,
      cat,
      amt,
    })),
  };
}

export function loadBankingState(): BankingState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw);
    if (typeof parsed.balance !== 'number' || !Array.isArray(parsed.tx)) {
      return createSeedState();
    }
    const tx: Transaction[] = parsed.tx.map((t: Partial<Transaction>, idx: number) => ({
      id: t.id || `tx-${idx}-${t.d || '0'}`,
      d: String(t.d || todayISO()),
      desc: String(t.desc || 'TRANSACTION'),
      cat: String(t.cat || 'Other'),
      amt: Number(t.amt || 0),
    }));
    return {
      balance: parsed.balance,
      savingsBalance: typeof parsed.savingsBalance === 'number' ? parsed.savingsBalance : OPENING_SAVINGS_BALANCE,
      creditBalance: typeof parsed.creditBalance === 'number' ? parsed.creditBalance : OPENING_CREDIT_BALANCE,
      creditLimit: typeof parsed.creditLimit === 'number' ? parsed.creditLimit : CREDIT_LIMIT,
      tx,
    };
  } catch {
    return createSeedState();
  }
}

export function saveBankingState(state: BankingState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function formatMoney(n: number): string {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function formatShortDate(d: string): string {
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function computeRunningBalances(tx: Transaction[], currentBalance: number): TransactionWithBalance[] {
  let run = currentBalance;
  return tx.map((item) => {
    const row: TransactionWithBalance = {
      ...item,
      runningBalance: +run.toFixed(2),
    };
    run = +(run - item.amt).toFixed(2);
    return row;
  });
}

export function exportTransactionsCsv(rows: TransactionWithBalance[]): void {
  const header = ['Date', 'Description', 'Category', 'Amount', 'Balance'];
  const lines = [
    header,
    ...rows.map((r) => [
      r.d,
      r.desc,
      r.cat,
      r.amt.toFixed(2),
      r.runningBalance.toFixed(2),
    ]),
  ];
  const csv = lines
    .map((line) => line.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(','))
    .join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'wellsfargo-everyday-checking-4821.csv';
  a.click();
  URL.revokeObjectURL(url);
}
