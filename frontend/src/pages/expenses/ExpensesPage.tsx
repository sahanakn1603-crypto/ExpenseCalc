
import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ExpenseCategory } from '../../types';
import { formatMoney } from '../../utils/money';
import {
  Receipt,
  Search,
  PlusCircle,
  Calendar,
  Trash2,
  Eye,
  FileText,
  UserRound,
} from 'lucide-react';
import { AddExpenseModal } from '../../components/expenses/AddExpenseModal';
import { getReceiptUrlApi } from '../../services/api';

const CATEGORIES: (ExpenseCategory | 'ALL')[] = [
  'ALL', 'Food', 'Accommodation', 'Transport', 'Shopping',
  'Entertainment', 'Groceries', 'Utilities', 'Travel', 'Other',
];

export const ExpensesPage: React.FC = () => {
  const { expenses, groups, deleteExpense } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [selectedCat, setSelectedCat] = useState<ExpenseCategory | 'ALL'>('ALL');
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null);
  const [receiptThumbnailUrls, setReceiptThumbnailUrls] = useState<Record<string, string>>({});

  // Load private image receipts using temporary signed URLs.
  useEffect(() => {
    let cancelled = false;

    const loadThumbnails = async () => {
      const imageReceipts = expenses.filter(
        (expense) =>
          expense.receiptUrl &&
          /\.(jpe?g|png|webp)(\?.*)?$/i.test(expense.receiptUrl)
      );

      const results = await Promise.all(
        imageReceipts.map(async (expense) => {
          try {
            const result = await getReceiptUrlApi(
              expense.groupId,
              expense.receiptUrl!
            );

            return [expense.id, result.receipt_url] as const;
          } catch (error) {
            console.error(
              `Could not load receipt thumbnail for ${expense.title}:`,
              error
            );
            return null;
          }
        })
      );

      if (!cancelled) {
        const urls: Record<string, string> = {};

        results.forEach((result) => {
          if (result) {
            urls[result[0]] = result[1];
          }
        });

        setReceiptThumbnailUrls(urls);
      }
    };

    void loadThumbnails();

    return () => {
      cancelled = true;
    };
  }, [expenses]);

  // Open the full receipt in a new tab.
  const handleViewReceipt = async (groupId: string, receiptPath: string) => {
    const receiptWindow = window.open('', '_blank');

    if (!receiptWindow) {
      alert('Please allow pop-ups in your browser to view receipts.');
      return;
    }

    receiptWindow.document.title = 'Loading receipt...';
    receiptWindow.document.body.innerHTML =
      '<p style="font-family:Arial;padding:24px">Loading receipt...</p>';

    try {
      const result = await getReceiptUrlApi(groupId, receiptPath);

      if (!result?.receipt_url) {
        throw new Error('Could not generate the receipt link.');
      }

      receiptWindow.location.href = result.receipt_url;
    } catch (error) {
      console.error('Receipt viewing failed:', error);
      receiptWindow.close();

      alert(
        error instanceof Error
          ? error.message
          : 'Unable to open this receipt. Please try again.'
      );
    }
  };

  const filteredExpenses = expenses.filter((e) => {
    const matchesSearch = e.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGroup = selectedGroup === 'ALL' || e.groupId === selectedGroup;
    const matchesCat = selectedCat === 'ALL' || e.category === selectedCat;

    return matchesSearch && matchesGroup && matchesCat;
  });

  const totalFilteredAmount = filteredExpenses.reduce(
    (sum, e) => sum + e.totalAmount,
    0
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-100 via-indigo-100 to-violet-100 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-200/70 shadow-sm">
              <Receipt className="w-5 h-5" />
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              Expenses History
            </h1>
          </div>

          <p className="text-xs sm:text-sm text-slate-500 font-medium pl-1">
            Track, review and manage every shared expense in one place.
          </p>
        </div>

        <button
          onClick={() => setIsAddExpenseOpen(true)}
          className="group inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-extrabold shadow-lg shadow-blue-500/20 transition-all duration-300 hover:-translate-y-0.5 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4 transition-transform group-hover:rotate-90" />
          Add Expense
        </button>
      </div>

      {/* Filters */}
      <div className="relative overflow-hidden rounded-[28px] border border-indigo-200/90 bg-gradient-to-br from-[#d5e4ff] via-[#e2d8ff] to-[#d2edff] shadow-[0_18px_45px_rgba(79,70,229,0.18)]">
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-violet-300/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-72 h-72 bg-sky-300/40 rounded-full blur-3xl pointer-events-none" />

        <div className="relative p-7 sm:p-8 space-y-8">

          {/* Search and Group Filter */}
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1 group">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by expense name..."
                className="w-full bg-slate-50/80 border border-slate-200/80 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-900 font-semibold placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all"
              />
            </div>

            <div className="relative w-full lg:w-72">
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="w-full appearance-none bg-gradient-to-br from-indigo-50 to-blue-50/70 border border-indigo-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all cursor-pointer"
              >
                <option value="ALL">All Groups</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>

              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-indigo-500">
                <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M5.22 7.22a.75.75 0 011.06 0L10 10.94l3.72-3.72a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0L5.22 8.28a.75.75 0 010-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Category Filter */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCat === cat;

                const colorStyles: Record<string, string> = {
                  ALL: 'from-slate-700 to-slate-900',
                  Food: 'from-orange-500 to-rose-500',
                  Accommodation: 'from-blue-500 to-indigo-500',
                  Transport: 'from-emerald-500 to-teal-500',
                  Shopping: 'from-violet-500 to-purple-500',
                  Entertainment: 'from-pink-500 to-rose-500',
                  Groceries: 'from-lime-500 to-green-500',
                  Utilities: 'from-amber-500 to-orange-500',
                  Travel: 'from-cyan-500 to-blue-500',
                  Other: 'from-slate-500 to-gray-600',
                };

                const inactiveStyles: Record<string, string> = {
                  ALL: 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200',
                  Food: 'bg-orange-50 text-orange-700 border-orange-100 hover:bg-orange-100',
                  Accommodation: 'bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100',
                  Transport: 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100',
                  Shopping: 'bg-violet-50 text-violet-700 border-violet-100 hover:bg-violet-100',
                  Entertainment: 'bg-pink-50 text-pink-700 border-pink-100 hover:bg-pink-100',
                  Groceries: 'bg-lime-50 text-lime-700 border-lime-100 hover:bg-lime-100',
                  Utilities: 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100',
                  Travel: 'bg-cyan-50 text-cyan-700 border-cyan-100 hover:bg-cyan-100',
                  Other: 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100',
                };

                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCat(cat)}
                    className={`px-5 py-3 rounded-2xl border text-sm font-extrabold whitespace-nowrap transition-all duration-200 ${
                      isSelected
                        ? `bg-gradient-to-r ${colorStyles[cat]} text-white border-transparent shadow-md shadow-slate-300/30 -translate-y-0.5`
                        : `${inactiveStyles[cat]} hover:-translate-y-0.5`
                    }`}
                  >
                    {cat === 'ALL' ? 'All Categories' : cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="relative overflow-hidden rounded-[28px] border border-indigo-200/80 bg-gradient-to-br from-white via-[#f5f7ff] to-[#eef4ff] shadow-[0_16px_40px_rgba(79,70,229,0.12)]">

        {/* Table Summary Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 sm:px-8 py-5 bg-gradient-to-r from-[#e5eaff] via-[#ede7ff] to-[#e2f2ff] border-b border-indigo-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Receipt className="w-5 h-5" />
            </div>

            <div>
              <p className="text-sm font-black text-slate-900">
                Expense Records
              </p>
              <p className="text-xs font-semibold text-slate-500 mt-1">
                Showing {filteredExpenses.length}{' '}
                {filteredExpenses.length === 1 ? 'expense' : 'expenses'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/80 border border-white shadow-sm self-start sm:self-auto">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <span className="font-black text-lg">₹</span>
            </div>

            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                Total Volume
              </p>
              <p className="text-base sm:text-lg font-black text-slate-950 font-mono">
                ₹{totalFilteredAmount.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gradient-to-r from-[#cbdcff] via-[#d9caff] to-[#c5e8ff] text-slate-800 uppercase tracking-[0.12em] text-[10px] sm:text-[11px] font-black border-b border-indigo-200">
                <th className="py-4 px-6">Expense Details</th>
                <th className="py-4 px-5">Group</th>
                <th className="py-4 px-5">Category</th>
                <th className="py-4 px-5">Paid By</th>
                <th className="py-4 px-5">Split Method</th>
                <th className="py-4 px-5 text-right">Total Amount</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-indigo-100/70 font-semibold text-slate-800">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                    No matching expenses found.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp) => {
                  const grp = groups.find((g) => g.id === exp.groupId);
                  const payerPart = grp?.participants.find(
                    (p) => p.id === exp.payers[0]?.participantId
                  );

                  const isImageReceipt =
                    !!exp.receiptUrl &&
                    /\.(jpe?g|png|webp)(\?.*)?$/i.test(exp.receiptUrl);

                  const isPdfReceipt =
                    !!exp.receiptUrl &&
                    /\.pdf(\?.*)?$/i.test(exp.receiptUrl);

                  return (
                    <tr
                      key={exp.id}
                      className="group hover:bg-gradient-to-r hover:from-blue-50/80 hover:via-violet-50/50 hover:to-indigo-50/60 transition-all duration-300"
                    >
                      {/* Expense Details and Thumbnail */}
                      <td className="py-5 px-6">
                        <div className="flex items-center gap-3">
                          {isImageReceipt && receiptThumbnailUrls[exp.id] ? (
                            <img
                              src={receiptThumbnailUrls[exp.id]}
                              alt={`Receipt for ${exp.title}`}
                              className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                              {isPdfReceipt ? (
                                <FileText className="w-5 h-5" />
                              ) : (
                                <Receipt className="w-5 h-5" />
                              )}
                            </div>
                          )}

                          <div>
                            <div className="font-black text-slate-950 text-sm">
                              {exp.title}
                            </div>

                            <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 font-bold">
                              <Calendar className="w-3 h-3" />
                              {exp.date}
                              {exp.notes && ` • ${exp.notes}`}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-5 px-5 font-bold text-slate-900">
                        {grp?.name || 'Group'}
                      </td>

                      <td className="py-5 px-5">
                        <span
                          className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-extrabold border shadow-sm ${
                            exp.category === 'Food'
                              ? 'bg-orange-100 text-orange-700 border-orange-200'
                              : exp.category === 'Accommodation'
                              ? 'bg-blue-100 text-blue-700 border-blue-200'
                              : exp.category === 'Transport'
                              ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                              : exp.category === 'Shopping'
                              ? 'bg-violet-100 text-violet-700 border-violet-200'
                              : exp.category === 'Entertainment'
                              ? 'bg-pink-100 text-pink-700 border-pink-200'
                              : exp.category === 'Groceries'
                              ? 'bg-lime-100 text-lime-700 border-lime-200'
                              : exp.category === 'Utilities'
                              ? 'bg-amber-100 text-amber-700 border-amber-200'
                              : exp.category === 'Travel'
                              ? 'bg-cyan-100 text-cyan-700 border-cyan-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {exp.category}
                        </span>
                      </td>

                      {/* Payer */}
                      <td className="py-5 px-5">
                        <div className="flex items-center gap-2">
                          {payerPart?.avatar ? (
                            <img
                              src={payerPart.avatar}
                              alt={payerPart.name || 'Payer'}
                              className="w-6 h-6 rounded-md object-cover ring-1 ring-slate-200"
                            />
                          ) : (
                            <div className="w-6 h-6 rounded-md bg-slate-200 text-slate-600 flex items-center justify-center">
                              <UserRound className="w-4 h-4" />
                            </div>
                          )}

                          <span className="font-bold text-slate-900">
                            {payerPart?.name || 'Payer'}
                          </span>
                        </div>
                      </td>

                      <td className="py-5 px-5 text-slate-600 font-semibold">
                        {exp.splitMethod === 'EQUAL'
                          ? `Equal (${exp.splits.length} people)`
                          : exp.splitMethod === 'EXACT'
                          ? 'Custom exact amounts'
                          : 'Percentage split'}
                      </td>

                      <td className="py-5 px-5 text-right">
                        <span className="inline-flex items-center px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 text-emerald-700 font-black font-mono text-sm shadow-sm">
                          {formatMoney(exp.totalAmount, grp?.currency)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-5 px-5">
                        <div className="flex items-center justify-end gap-2">
                          {exp.receiptUrl && (
                            <button
                              onClick={() =>
                                handleViewReceipt(exp.groupId, exp.receiptUrl!)
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-blue-700 bg-blue-50 border border-blue-200 hover:text-white hover:bg-blue-600 hover:border-blue-600 transition-all duration-200 text-xs font-bold whitespace-nowrap"
                              title="View Receipt"
                            >
                              <Eye className="w-4 h-4" />
                              View Receipt
                            </button>
                          )}

                          <button
                            onClick={() => setExpenseToDelete(exp.id)}
                            className="p-2.5 rounded-xl text-rose-600 bg-rose-50 border border-rose-200 hover:text-white hover:bg-rose-500 hover:border-rose-500 hover:shadow-md hover:shadow-rose-500/20 transition-all duration-200"
                            title="Delete Expense"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Modal */}
      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
      />

      {/* Delete Confirmation */}
      {expenseToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-rose-100 animate-in fade-in zoom-in duration-200">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
              <Trash2 className="w-6 h-6" />
            </div>

            <h2 className="text-xl font-black text-slate-900 text-center">
              Delete Expense?
            </h2>

            <p className="mt-2 text-sm text-slate-500 text-center leading-relaxed">
              Are you sure you want to delete this expense? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setExpenseToDelete(null)}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 transition-all"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  deleteExpense(expenseToDelete);
                  setExpenseToDelete(null);
                }}
                className="flex-1 rounded-xl bg-rose-500 px-4 py-3 text-sm font-bold text-white shadow-md shadow-rose-500/20 hover:bg-rose-600 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
