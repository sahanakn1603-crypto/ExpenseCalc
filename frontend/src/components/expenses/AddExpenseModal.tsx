
import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { ExpenseCategory, SplitMethod } from '../../types';
import { roundToTwo, formatMoney } from '../../utils/money';
import {
  Utensils,
  Home,
  Car,
  ShoppingBag,
  Film,
  ShoppingCart,
  Zap,
  Plane,
  Receipt,
  AlertCircle,
  CheckCircle2,
  Calendar,
  FileText,
  Upload,
  X,
} from 'lucide-react';

import {
  uploadReceiptApi,
  deleteReceiptApi,
} from '../../services/api';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultGroupId?: string;
}

const CATEGORIES: { label: ExpenseCategory; icon: any; color: string }[] = [
  { label: 'Food', icon: Utensils, color: 'text-amber-800 bg-amber-100 border-amber-300' },
  { label: 'Accommodation', icon: Home, color: 'text-blue-800 bg-blue-100 border-blue-300' },
  { label: 'Transport', icon: Car, color: 'text-emerald-800 bg-emerald-100 border-emerald-300' },
  { label: 'Shopping', icon: ShoppingBag, color: 'text-purple-800 bg-purple-100 border-purple-300' },
  { label: 'Entertainment', icon: Film, color: 'text-rose-800 bg-rose-100 border-rose-300' },
  { label: 'Groceries', icon: ShoppingCart, color: 'text-teal-800 bg-teal-100 border-teal-300' },
  { label: 'Utilities', icon: Zap, color: 'text-yellow-800 bg-yellow-100 border-yellow-300' },
  { label: 'Travel', icon: Plane, color: 'text-cyan-800 bg-cyan-100 border-cyan-300' },
  { label: 'Other', icon: Receipt, color: 'text-slate-800 bg-slate-100 border-slate-300' },
];

const MAX_RECEIPT_SIZE = 10 * 1024 * 1024;

const ALLOWED_RECEIPT_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
  isOpen,
  onClose,
  defaultGroupId,
}) => {
  const { groups, addExpense } = useApp();

  const [selectedGroupId, setSelectedGroupId] = useState(defaultGroupId || groups[0]?.id || '');
  const [title, setTitle] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [splitMethod, setSplitMethod] = useState<SplitMethod>('EQUAL');
  const [selectedPayerId, setSelectedPayerId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptError, setReceiptError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Participant IDs participating in the split
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);

  // For exact amounts split: participantId -> amount
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>({});

  // For percentage split: participantId -> percent
  const [customPercentages, setCustomPercentages] = useState<Record<string, string>>({});

  const currentGroup = groups.find((g) => g.id === selectedGroupId) || groups[0];

  // Set defaults when group changes or modal opens
 
  // Reset the form whenever the modal opens
  useEffect(() => {
    if (!isOpen) return;

    const initialGroupId =
      defaultGroupId || groups[0]?.id || '';

    const initialGroup = groups.find(
      (group) => group.id === initialGroupId
    );

    setSelectedGroupId(initialGroupId);
    setTitle('');
    setAmountStr('');
    setCategory('Food');
    setSplitMethod('EQUAL');
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');

    setReceiptFile(null);
    setReceiptError('');
    setSubmitError('');
    setIsSubmitting(false);

    const participantIds =
      initialGroup?.participants.map((p) => p.id) || [];

    setSelectedPayerId(participantIds[0] || '');
    setSelectedParticipants(participantIds);

    const equalPercentage =
      participantIds.length > 0
        ? (100 / participantIds.length).toFixed(1)
        : '0';

    const initialAmounts: Record<string, string> = {};
    const initialPercentages: Record<string, string> = {};

    participantIds.forEach((id) => {
      initialAmounts[id] = '0.00';
      initialPercentages[id] = equalPercentage;
    });

    setCustomAmounts(initialAmounts);
    setCustomPercentages(initialPercentages);
  }, [isOpen, defaultGroupId, groups]);

  // Update split defaults when the selected group changes
  useEffect(() => {
    if (!currentGroup) return;

    const participantIds = currentGroup.participants.map(
      (participant) => participant.id
    );

    setSelectedPayerId(participantIds[0] || '');
    setSelectedParticipants(participantIds);

    const equalPercentage =
      participantIds.length > 0
        ? (100 / participantIds.length).toFixed(1)
        : '0';

    const initialAmounts: Record<string, string> = {};
    const initialPercentages: Record<string, string> = {};

    participantIds.forEach((id) => {
      initialAmounts[id] = '0.00';
      initialPercentages[id] = equalPercentage;
    });

    setCustomAmounts(initialAmounts);
    setCustomPercentages(initialPercentages);
  }, [selectedGroupId, currentGroup]);


  const totalAmount = parseFloat(amountStr) || 0;

  const handleReceiptChange = (file: File | null) => {
    setReceiptError('');
    setSubmitError('');

    if (!file) {
      setReceiptFile(null);
      return;
    }

    if (!ALLOWED_RECEIPT_TYPES.includes(file.type)) {
      setReceiptFile(null);
      setReceiptError('Only JPG, PNG, WebP and PDF files are allowed.');
      return;
    }

    if (file.size > MAX_RECEIPT_SIZE) {
      setReceiptFile(null);
      setReceiptError('Receipt size cannot exceed 10 MB.');
      return;
    }

    setReceiptFile(file);
  };

  // Calculate allocations based on split method
  const getSplitsSummary = () => {
    if (splitMethod === 'EQUAL') {
      const count = selectedParticipants.length;

      if (count === 0 || totalAmount <= 0) {
        return {
          isValid: false,
          message: 'Select at least one participant.',
        };
      }

      const share = roundToTwo(totalAmount / count);

      return {
        isValid: true,
        message: `Each selected participant pays ${formatMoney(share, currentGroup?.currency)}`,
      };
    }

    if (splitMethod === 'EXACT') {
      const sum = selectedParticipants.reduce(
        (acc, pid) => acc + (parseFloat(customAmounts[pid]) || 0),
        0
      );

      const roundedSum = roundToTwo(sum);
      const diff = roundToTwo(totalAmount - roundedSum);

      if (Math.abs(diff) < 0.01) {
        return {
          isValid: true,
          message: 'All custom shares equal total amount exactly!',
        };
      }

      if (diff > 0) {
        return {
          isValid: false,
          message: `${formatMoney(diff, currentGroup?.currency)} unallocated. Total must equal ${formatMoney(totalAmount, currentGroup?.currency)}.`,
        };
      }

      return {
        isValid: false,
        message: `Exceeds total by ${formatMoney(Math.abs(diff), currentGroup?.currency)}. Must equal ${formatMoney(totalAmount, currentGroup?.currency)}.`,
      };
    }

    if (splitMethod === 'PERCENTAGE') {
      const sumPct = selectedParticipants.reduce(
        (acc, pid) => acc + (parseFloat(customPercentages[pid]) || 0),
        0
      );

      const roundedPct = roundToTwo(sumPct);
      const diffPct = roundToTwo(100 - roundedPct);

      if (Math.abs(diffPct) < 0.1) {
        return {
          isValid: true,
          message: 'Percentages total 100%!',
        };
      }

      return {
        isValid: false,
        message: `Total percentage is ${roundedPct}%. Must equal 100% (diff: ${diffPct}%).`,
      };
    }

    return {
      isValid: false,
      message: '',
    };
  };

  const validation = getSplitsSummary();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !title.trim() ||
      totalAmount <= 0 ||
      !validation.isValid ||
      !currentGroup ||
      !selectedPayerId ||
      selectedParticipants.length === 0
    ) {
      return;
    }

    setSubmitError('');
    setIsSubmitting(true);

    let uploadedReceiptPath: string | undefined;

    try {
      // Upload the selected receipt before creating the expense.
      if (receiptFile) {
        const uploadResult = await uploadReceiptApi(
          currentGroup.id,
          receiptFile
        );

        uploadedReceiptPath = uploadResult.receipt_path;
      }

      let finalSplits: {
        participantId: string;
        shareAmount: number;
        percentage?: number;
      }[] = [];

      if (splitMethod === 'EQUAL') {
        const count = selectedParticipants.length;
        const baseShare = roundToTwo(totalAmount / count);
        const remainder = roundToTwo(totalAmount - baseShare * count);

        finalSplits = selectedParticipants.map((pid, idx) => {
          let allocated = baseShare;

          if (idx === 0) {
            allocated = roundToTwo(allocated + remainder);
          }

          return {
            participantId: pid,
            shareAmount: allocated,
          };
        });
      } else if (splitMethod === 'EXACT') {
        finalSplits = selectedParticipants.map((pid) => ({
          participantId: pid,
          shareAmount: roundToTwo(parseFloat(customAmounts[pid]) || 0),
        }));
      } else if (splitMethod === 'PERCENTAGE') {
        finalSplits = selectedParticipants.map((pid) => {
          const pct = parseFloat(customPercentages[pid]) || 0;
          const share = roundToTwo((totalAmount * pct) / 100);

          return {
            participantId: pid,
            shareAmount: share,
            percentage: pct,
          };
        });
      }

      // Save the uploaded receipt path with the expense.
      await addExpense({
        groupId: currentGroup.id,
        title: title.trim(),
        totalAmount,
        category,
        splitMethod,
        payers: [
          {
            participantId: selectedPayerId,
            amount: totalAmount,
          },
        ],
        splits: finalSplits,
        date,
        notes: notes.trim() || undefined,
        receiptUrl: uploadedReceiptPath,
      });

      // Expense saved successfully.
      setReceiptFile(null);
      setReceiptError('');
      setSubmitError('');
      onClose();
    } catch (error) {
      // If expense creation fails after upload, try to remove the orphaned file.
      if (uploadedReceiptPath) {
        try {
          await deleteReceiptApi(
            currentGroup.id,
            uploadedReceiptPath
          );
        } catch (cleanupError) {
          console.error('Could not clean up uploaded receipt:', cleanupError);
        }
      }

      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Could not save the expense. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      title="Add New Expense"
      subtitle="Record and intelligently split group spending"
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Group Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1.5">
            Select Group
          </label>

          <select
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(e.target.value)}
            className="w-full h-11 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 shadow-xs transition focus:outline-hidden focus:border-blue-600 focus:ring-4 focus:ring-blue-100 px-3.5 font-semibold cursor-pointer"
          >
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.participants.length} members)
              </option>
            ))}
          </select>
        </div>

        {/* Title and Amount */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5">
              Expense Description *
            </label>

            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Candolim Villa, Dinner Shack"
              className="w-full h-11 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 shadow-xs transition focus:outline-hidden focus:border-blue-600 focus:ring-4 focus:ring-blue-100 px-3.5 font-medium placeholder:text-slate-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5">
              Total Amount ({currentGroup?.currency || '₹'}) *
            </label>

            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-semibold text-sm pointer-events-none">
                {currentGroup?.currency || '₹'}
              </span>

              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                placeholder="0.00"
                className="w-full h-11 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 shadow-xs transition focus:outline-hidden focus:border-blue-600 focus:ring-4 focus:ring-blue-100 pl-12 pr-3.5 text-base font-bold tabular-nums placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Category Picker */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-2">
            Category
          </label>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = category === cat.label;

              return (
                <button
                  type="button"
                  key={cat.label}
                  onClick={() => setCategory(cat.label)}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-center justify-center gap-1.5 px-1.5 py-2.5 rounded-xl border text-center transition-all focus-visible:outline-2 focus-visible:outline-blue-600 ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold ring-2 ring-blue-600/20 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 font-medium hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className={`flex items-center justify-center w-8 h-8 rounded-lg border ${cat.color}`}>
                    <Icon className="w-4 h-4" />
                  </span>

                  <span className="text-[11px] truncate w-full">
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Payer Selection */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1.5">
            Paid Upfront By
          </label>

          <select
            value={selectedPayerId}
            onChange={(e) => setSelectedPayerId(e.target.value)}
            className="w-full h-11 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 shadow-xs transition focus:outline-hidden focus:border-blue-600 focus:ring-4 focus:ring-blue-100 px-3.5 font-semibold cursor-pointer"
          >
            {currentGroup?.participants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} {p.isGuest ? '(Guest)' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Split Method Tabs */}
        <div className="border border-slate-200 rounded-2xl p-3 sm:p-4 bg-slate-50/70">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-3">
            <div>
              <span className="block text-sm font-bold text-slate-900">
                Split Method
              </span>

              <span className="block text-xs text-slate-500">
                {currentGroup?.participants.filter((p) => selectedParticipants.includes(p.id)).length || 0} of{' '}
                {currentGroup?.participants.length || 0} members included
              </span>
            </div>

            <div className="grid grid-cols-3 bg-slate-200/70 p-1 rounded-xl text-xs font-semibold gap-1">
              {(['EQUAL', 'EXACT', 'PERCENTAGE'] as SplitMethod[]).map((method) => (
                <button
                  type="button"
                  key={method}
                  onClick={() => setSplitMethod(method)}
                  className={`px-3 py-2 rounded-lg transition-all ${
                    splitMethod === method
                      ? 'bg-white text-blue-700 font-bold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {method === 'EQUAL'
                    ? 'Equal'
                    : method === 'EXACT'
                      ? 'Custom'
                      : 'Percentage'}
                </button>
              ))}
            </div>
          </div>

          {/* Participant Split List */}
          <div className="space-y-2 mt-2">
            {currentGroup?.participants.map((p) => {
              const isChecked = selectedParticipants.includes(p.id);

              return (
                <div
                  key={p.id}
                  className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2.5 rounded-xl border transition-all ${
                    isChecked
                      ? 'bg-white border-blue-200 shadow-xs'
                      : 'bg-transparent border-slate-200 opacity-60 hover:opacity-90'
                  }`}
                >
                  <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedParticipants([...selectedParticipants, p.id]);
                        } else {
                          setSelectedParticipants(
                            selectedParticipants.filter((id) => id !== p.id)
                          );
                        }
                      }}
                      className="w-4 h-4 shrink-0 rounded border-slate-300 text-blue-600 accent-blue-600 focus:ring-blue-500"
                    />

                    <img
                      src={p.avatar}
                      alt={p.name}
                      className="w-8 h-8 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
                    />

                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {p.name}{' '}
                      {p.isGuest && (
                        <span className="text-[10px] text-amber-700 font-bold ml-1 px-1.5 py-0.2 bg-amber-100 rounded">
                          (Guest)
                        </span>
                      )}
                    </span>
                  </label>

                  {/* Split Method Specific Controls */}
                  {isChecked && (
                    <div className="ml-auto shrink-0 flex items-center gap-2">
                      {splitMethod === 'EQUAL' && (
                        <span className="text-sm font-bold text-blue-700 tabular-nums">
                          {selectedParticipants.length > 0 && totalAmount > 0
                            ? formatMoney(
                                roundToTwo(totalAmount / selectedParticipants.length),
                                currentGroup.currency
                              )
                            : `${currentGroup.currency}0.00`}
                        </span>
                      )}

                      {splitMethod === 'EXACT' && (
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-black text-slate-400">
                            {currentGroup.currency}
                          </span>

                          <input
                            type="number"
                            step="0.01"
                            value={customAmounts[p.id] || ''}
                            onChange={(e) =>
                              setCustomAmounts({
                                ...customAmounts,
                                [p.id]: e.target.value,
                              })
                            }
                            placeholder="0.00"
                            className="w-28 bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-right text-slate-900 tabular-nums focus:outline-hidden focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                          />
                        </div>
                      )}

                      {splitMethod === 'PERCENTAGE' && (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            step="0.1"
                            value={customPercentages[p.id] || ''}
                            onChange={(e) =>
                              setCustomPercentages({
                                ...customPercentages,
                                [p.id]: e.target.value,
                              })
                            }
                            placeholder="0"
                            className="w-20 bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-right text-slate-900 tabular-nums focus:outline-hidden focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                          />

                          <span className="text-xs font-black text-slate-500">
                            %
                          </span>

                          <span className="text-xs font-bold text-blue-700 min-w-20 text-right tabular-nums">
                            {formatMoney(
                              roundToTwo(
                                (totalAmount * (parseFloat(customPercentages[p.id]) || 0)) / 100
                              ),
                              currentGroup.currency
                            )}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Validation Feedback Bar */}
          <div
            className={`mt-3 flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
              validation.isValid
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            {validation.isValid ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
            )}

            <span>{validation.message}</span>
          </div>
        </div>

        {/* Date and Receipt Attachment */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Expense Date
            </label>

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-11 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 shadow-xs transition focus:outline-hidden focus:border-blue-600 focus:ring-4 focus:ring-blue-100 px-3.5 font-medium"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              Receipt / Bill Attachment
            </label>

            <label className="flex items-center gap-2 w-full min-h-11 bg-slate-50 border border-dashed border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-600 cursor-pointer hover:border-blue-400 transition">
              <Upload className="w-4 h-4 shrink-0 text-blue-600" />

              <span className="truncate">
                {receiptFile ? receiptFile.name : 'Choose JPG, PNG, WebP or PDF'}
              </span>

              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                disabled={isSubmitting}
                onChange={(e) => handleReceiptChange(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>

            {receiptFile && (
              <div className="flex items-center justify-between gap-2 mt-2 text-xs text-slate-600">
                <span>
                  {(receiptFile.size / (1024 * 1024)).toFixed(2)} MB selected
                </span>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setReceiptFile(null)}
                  className="flex items-center gap-1 text-red-600 hover:text-red-700 font-semibold"
                >
                  <X className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            )}

            {receiptError && (
              <p className="mt-2 text-xs text-red-600">
                {receiptError}
              </p>
            )}

            <p className="mt-1 text-[11px] text-slate-500">
              Maximum file size: 10 MB
            </p>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1.5">
            Notes (Optional)
          </label>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Add additional details about this expense..."
            className="w-full bg-white border border-slate-300 rounded-xl text-sm text-slate-900 shadow-xs transition focus:outline-hidden focus:border-blue-600 focus:ring-4 focus:ring-blue-100 px-3.5 py-2.5 resize-y"
          />
        </div>

        {/* Submission Error */}
        {submitError && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-11 px-5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              isSubmitting ||
              !validation.isValid ||
              totalAmount <= 0 ||
              !title.trim() ||
              !selectedPayerId ||
              selectedParticipants.length === 0
            }
            className="h-11 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:shadow-none disabled:cursor-not-allowed text-white text-sm font-bold shadow-md shadow-blue-500/25 transition-all"
          >
            {isSubmitting
              ? 'Uploading & Saving...'
              : 'Save & Recalculate Group'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
