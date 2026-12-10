import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Download, Search, X } from 'lucide-react';
import { TransactionWithBalance } from '../types/banking';
import { formatMoney, formatShortDate } from '../data/seed';

interface AccountActivityProps {
  balance: number;
  transactions: TransactionWithBalance[];
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onDownloadCsv: (filtered: TransactionWithBalance[]) => void;
}

type TypeFilter = 'all' | 'credits' | 'debits';

export const AccountActivity: React.FC<AccountActivityProps> = ({
  balance,
  transactions,
  onOpenDeposit,
  onOpenWithdraw,
  onDownloadCsv,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [fromDate, setFromDate] = useState('2024-03-01');
  const [toDate, setToDate] = useState('');

  const categories = useMemo(() => {
    return Array.from(new Set(transactions.map((t) => t.cat))).sort();
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((t) => {
      if (category && t.cat !== category) return false;
      if (typeFilter === 'credits' && t.amt <= 0) return false;
      if (typeFilter === 'debits' && t.amt >= 0) return false;
      if (fromDate && t.d < fromDate) return false;
      if (toDate && t.d > toDate) return false;
      if (q) {
        const matchDesc = t.desc.toLowerCase().includes(q);
        const matchAmt = String(Math.abs(t.amt)).includes(q);
        const matchCat = t.cat.toLowerCase().includes(q);
        if (!matchDesc && !matchAmt && !matchCat) return false;
      }
      return true;
    });
  }, [transactions, query, category, typeFilter, fromDate, toDate]);

  const hasActiveFilters =
    query !== '' || category !== '' || typeFilter !== 'all' || fromDate !== '2024-03-01' || toDate !== '';

  const resetFilters = () => {
    setQuery('');
    setCategory('');
    setTypeFilter('all');
    setFromDate('2024-03-01');
    setToDate('');
  };

  return (
    <div className="space-y-6">
      {/* Header Summary Strip */}
      <section className="bg-white border border-[#E4DFDA] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <div className="text-sm text-[#6E6663]">
            Everyday Checking · <span className="font-mono">••••4821</span>
          </div>
          <div className="font-serif text-3xl sm:text-4xl font-semibold text-[#171413] tabular-nums mt-1">
            {formatMoney(balance)}
          </div>
          <div className="text-xs text-[#6E6663] mt-1">Available balance</div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenDeposit}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D71E28] hover:bg-[#B01C24] text-white text-sm font-semibold rounded-full transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>Deposit</span>
          </button>
          <button
            type="button"
            onClick={onOpenWithdraw}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-[#FAF8F6] text-[#171413] border border-[#C9C1BC] text-sm font-semibold rounded-full transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Withdraw</span>
          </button>
          <button
            type="button"
            onClick={() => onDownloadCsv(filtered)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-[#FAF8F6] text-[#3D3633] border border-[#E4DFDA] text-sm font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </section>

      {/* Filter Controls */}
      <section className="bg-white border border-[#E4DFDA] rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Segmented Type Filter */}
          <div className="inline-flex items-center gap-1 p-1 bg-[#F3EFEA] rounded-lg self-start">
            {(
              [
                { key: 'all', label: 'All activity' },
                { key: 'credits', label: 'Deposits & credits' },
                { key: 'debits', label: 'Withdrawals & debits' },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTypeFilter(item.key)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  typeFilter === item.key
                    ? 'bg-white text-[#171413] shadow-xs'
                    : 'text-[#5C5552] hover:text-[#171413]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#6E6663]">
            <span className="tabular-nums">
              Showing {filtered.length} of {transactions.length} transactions
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-[#D71E28] font-semibold hover:underline cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear filters</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label htmlFor="act-search" className="block text-xs font-medium text-[#6E6663] mb-1">
              Search
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#8C837E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="act-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Description or amount"
                className="w-full h-10 pl-9 pr-3 rounded-md border border-[#C9C1BC] text-sm text-[#171413] bg-white placeholder:text-[#A8A09B]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="act-cat" className="block text-xs font-medium text-[#6E6663] mb-1">
              Category
            </label>
            <select
              id="act-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-[#C9C1BC] text-sm text-[#171413] bg-white"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="act-from" className="block text-xs font-medium text-[#6E6663] mb-1">
              From date
            </label>
            <input
              id="act-from"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-[#C9C1BC] text-sm text-[#171413] bg-white tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="act-to" className="block text-xs font-medium text-[#6E6663] mb-1">
              To date
            </label>
            <input
              id="act-to"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-[#C9C1BC] text-sm text-[#171413] bg-white tabular-nums"
            />
          </div>
        </div>
      </section>

      {/* Transactions Table (Desktop) & Card List (Mobile) */}
      <section className="bg-white border border-[#E4DFDA] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-base font-medium text-[#171413]">
              No transactions match your current filters.
            </p>
            <p className="text-sm text-[#6E6663] mt-1">
              Try widening your date range or clearing the search query.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-5 py-2 text-sm font-semibold text-white bg-[#D71E28] hover:bg-[#B01C24] rounded-full cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-[#FAF8F6] border-b border-[#E4DFDA] text-xs font-semibold text-[#6E6663]">
                    <th className="text-left py-3 px-5 w-32">Date</th>
                    <th className="text-left py-3 px-4">Description</th>
                    <th className="text-left py-3 px-4 w-32">Category</th>
                    <th className="text-right py-3 px-4 w-36">Amount</th>
                    <th className="text-right py-3 px-5 w-40">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE8] text-sm">
                  {filtered.map((t) => {
                    const isCredit = t.amt > 0;
                    return (
                      <tr key={t.id} className="hover:bg-[#FAF8F6] transition-colors">
                        <td className="py-3.5 px-5 text-[#5C5552] whitespace-nowrap tabular-nums">
                          {formatShortDate(t.d)}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-[#171413]">{t.desc}</td>
                        <td className="py-3.5 px-4 text-[#6E6663] whitespace-nowrap">{t.cat}</td>
                        <td
                          className={`py-3.5 px-4 text-right font-semibold whitespace-nowrap tabular-nums ${
                            isCredit ? 'text-[#0A7E3E]' : 'text-[#171413]'
                          }`}
                        >
                          {isCredit ? '+' : '-'}
                          {formatMoney(Math.abs(t.amt))}
                        </td>
                        <td className="py-3.5 px-5 text-right text-[#5C5552] whitespace-nowrap tabular-nums">
                          {formatMoney(t.runningBalance)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-[#F0ECE8]">
              {filtered.map((t) => {
                const isCredit = t.amt > 0;
                return (
                  <div key={t.id} className="p-4 space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-sm font-medium text-[#171413] leading-snug">
                        {t.desc}
                      </div>
                      <div
                        className={`text-sm font-semibold whitespace-nowrap tabular-nums ${
                          isCredit ? 'text-[#0A7E3E]' : 'text-[#171413]'
                        }`}
                      >
                        {isCredit ? '+' : '-'}
                        {formatMoney(Math.abs(t.amt))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#6E6663]">
                      <span>
                        <span className="tabular-nums">{formatShortDate(t.d)}</span> · {t.cat}
                      </span>
                      <span className="tabular-nums">Bal {formatMoney(t.runningBalance)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
};
