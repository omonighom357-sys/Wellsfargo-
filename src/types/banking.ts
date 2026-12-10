export type AppScreen = 'landing' | 'login' | 'app';

export type DashboardTab = 'summary' | 'activity' | 'transfer' | 'billpay';

export interface Transaction {
  id: string;
  d: string;
  desc: string;
  cat: string;
  amt: number;
}

export interface BankingState {
  balance: number;
  savingsBalance: number;
  creditBalance: number;
  creditLimit: number;
  tx: Transaction[];
}

export interface TransactionWithBalance extends Transaction {
  runningBalance: number;
}
