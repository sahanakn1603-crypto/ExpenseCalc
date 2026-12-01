
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SettlementStatus } from '../../types';
import { formatMoney } from '../../utils/money';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { ReportPaymentModal } from '../../components/settlements/ReportPaymentModal';
import { DisputeModal } from '../../components/settlements/DisputeModal';

export const SettlementsPage: React.FC = () => {
  const {
    groups,
    settlements,
    currentUser,
    getGroupSettlementSuggestions,
    confirmPayment,
  } = useApp();

  const [filterStatus, setFilterStatus] = useState<SettlementStatus | 'ALL'>('ALL');

  const [activeReportModal, setActiveReportModal] = useState<{
    isOpen: boolean;
    groupId: string;
    payerId: string;
    payerName: string;
    receiverId: string;
    receiverName: string;
    suggestedAmount: number;
    currency?: string;
  } | null>(null);

  const [activeDisputeModal, setActiveDisputeModal] = useState<{
    isOpen: boolean;
    settlementId: string;
  } | null>(null);

  // Gather all Greedy suggestions across all active groups
  const allSuggestions: {
    groupId: string;
    groupName: string;
    currency: string;
    fromId: string;
    fromName: string;
    toId: string;
    toName: string;
    amount: number;
  }[] = [];

  
groups.forEach((grp) => {
  const suggestions = getGroupSettlementSuggestions(grp.id);

  suggestions.forEach((s) => {
    // Find payments already reported for this exact transfer.
    const alreadyReported = settlements
      .filter(
        (payment) =>
          payment.groupId === grp.id &&
          payment.payerId === s.fromId &&
          payment.receiverId === s.toId &&
          payment.status === 'REPORTED'
      )
      .reduce((total, payment) => total + payment.paidAmount, 0);

    // Keep only the amount that has not yet been reported.
    const remainingAmount = Number(
      Math.max(0, s.amount - alreadyReported).toFixed(2)
    );

    // Do not show another report button if the full amount is reported.
    if (remainingAmount <= 0.009) return;

    allSuggestions.push({
      groupId: grp.id,
      groupName: grp.name,
      currency: grp.currency,
      fromId: s.fromId,
      fromName: s.fromName,
      toId: s.toId,
      toName: s.toName,
      amount: remainingAmount,
    });
  });
});

  // Filter existing reported/recorded settlements
  const filteredSettlements = settlements.filter(
    (s) => filterStatus === 'ALL' || s.status === filterStatus
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
          Settlements & Debt Optimization
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
          Review greedy algorithm payment suggestions, report external UPI/cash transfers, and confirm payments
        </p>
      </div>

      {/* Section 1: Algorithmic Greedy Settlement Suggestions */}
      <div className="relative overflow-hidden p-6 sm:p-7 rounded-[32px] border border-white/80 bg-gradient-to-br from-[#bff7ed] via-[#ffe2cb] to-[#f7c8f5] shadow-[0_18px_45px_rgba(236,72,153,0.14)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3.5 border-b-2 border-slate-100">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-black text-slate-950">
                Pending Report Payments
              </h2>
            </div>
            
          </div>
        </div>

        {allSuggestions.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 font-bold">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
            No outstanding balances! All groups are currently settled.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allSuggestions.map((item, idx) => {
              const grp = groups.find((g) => g.id === item.groupId);
              const fromPart = grp?.participants.find((p) => p.id === item.fromId);
              const toPart = grp?.participants.find((p) => p.id === item.toId);

              return (
                <div
                  key={idx}
                  className={`relative p-5 rounded-2xl border border-[#41577D] bg-gradient-to-br from-[#2C4268] via-[#243755] to-[#1D2D49] flex flex-col justify-between gap-4 shadow-[0_10px_30px_rgba(15,23,42,0.25)] hover:-translate-y-1 hover:shadow-[0_14px_35px_rgba(30,64,175,0.25)] transition-all duration-300 ${
                    idx % 4 === 0
                      ? 'border-t-4 border-t-amber-400'
                      : idx % 4 === 1
                      ? 'border-t-4 border-t-emerald-400'
                      : idx % 4 === 2
                      ? 'border-t-4 border-t-violet-400'
                      : 'border-t-4 border-t-pink-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    {/* Payer */}
                    <div className="flex items-center gap-3">
                      <img
                        src={fromPart?.avatar}
                        alt={item.fromName}
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-blue-400/40"
                      />
                      <div>
                        <span className="text-xs text-slate-300 block font-extrabold uppercase tracking-wider">
                          Debtor
                        </span>
                        <span className="text-base sm:text-lg font-extrabold text-white">
                          {item.fromName}
                        </span>
                      </div>
                    </div>

                    <ArrowRight className="w-5 h-5 text-slate-300 shrink-0" />

                    {/* Receiver */}
                    <div className="flex items-center gap-3 text-right">
                      <div>
                        <span className="text-xs text-slate-300 block font-extrabold uppercase tracking-wider">
                          Receiver
                        </span>
                        <span className="text-base sm:text-lg font-extrabold text-white">
                          {item.toName}
                        </span>
                      </div>
                      <img
                        src={toPart?.avatar}
                        alt={item.toName}
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-emerald-400/40"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t-2 border-slate-400/40 flex items-center justify-between text-sm">
                    <div>
                      <span className="text-sm text-slate-200 block font-bold">
                        {item.groupName}
                      </span>
                      <strong className="text-blue-300 font-mono font-black text-xl sm:text-2xl">
                        {item.currency}{item.amount.toFixed(2)}
                      </strong>
                    </div>

                   
{fromPart?.userId === currentUser.id && (
  <button
    onClick={() =>
      setActiveReportModal({
        isOpen: true,
        groupId: item.groupId,
        payerId: item.fromId,
        payerName: item.fromName,
        receiverId: item.toId,
        receiverName: item.toName,
        suggestedAmount: item.amount,
        currency: item.currency,
      })
    }
    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md shadow-blue-500/25 transition-all hover:scale-105"
  >
    Report Payment
  </button>
)}

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Settlement Payment Records & Confirmation Workflow */}
      <div className="relative overflow-hidden p-6 sm:p-7 rounded-[32px] border border-white/80 bg-gradient-to-br from-[#bff7ed] via-[#ffe2cb] to-[#f7c8f5] shadow-[0_18px_45px_rgba(236,72,153,0.14)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b-2 border-slate-100">
          <div>
            <h2 className="text-lg font-black text-slate-950">
              Payment Reporting & Confirmations Ledger
            </h2>
            <p className="text-xs text-slate-600 font-medium mt-0.5">
              Only confirmed payments affect the final net balances. Suggested transfers remain pending until verified.
            </p>
          </div>

          {/* Status Filter */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold border border-slate-200 self-start sm:self-auto">
            {(['ALL', 'REPORTED', 'CONFIRMED', 'DISPUTED'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3.5 py-1.5 rounded-lg transition-all ${
                  filterStatus === st
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {st === 'ALL' ? 'All' : st}
              </button>
            ))}
          </div>
        </div>

        {filteredSettlements.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500 font-bold">
            No payments recorded under this filter status.
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredSettlements.map((stl) => {
              const grp = groups.find((g) => g.id === stl.groupId);
              const payerPart = grp?.participants.find((p) => p.id === stl.payerId);
              const receiverPart = grp?.participants.find((p) => p.id === stl.receiverId);
              const isReceiver = receiverPart?.userId === currentUser.id;

              return (
                <div
                  key={stl.id}
                  className="p-5 rounded-2xl border-2 border-slate-200 hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white shadow-2xs"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 font-bold shadow-xs ${
                        stl.status === 'CONFIRMED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : stl.status === 'REPORTED'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {stl.status === 'CONFIRMED' ? (
                        <CheckCircle2 className="w-6 h-6" />
                      ) : stl.status === 'REPORTED' ? (
                        <Clock className="w-6 h-6" />
                      ) : (
                        <AlertTriangle className="w-6 h-6" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-black text-sm text-slate-950">
                          {payerPart?.name} paid {receiverPart?.name}
                        </span>
                        <Badge
                          variant={
                            stl.status === 'CONFIRMED'
                              ? 'emerald'
                              : stl.status === 'REPORTED'
                              ? 'amber'
                              : 'coral'
                          }
                          size="sm"
                          dot
                        >
                          {stl.status}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 text-sm text-slate-800 font-semibold mt-1">
                         <strong className="text-slate-950">{grp?.name}</strong>                        <span>•</span>
                        <span>Channel: <strong>{stl.paymentMethod}</strong></span>
                        {stl.referenceId && (
                          <>
                            <span>•</span>
                            <span className="font-mono font-extrabold text-slate-950">Ref: {stl.referenceId}</span>
                          </>
                        )}
                        {stl.proofNote && (
                          <>
                            <span>•</span>
                            <span className="italic text-slate-700">"{stl.proofNote}"</span>
                          </>
                        )}
                      </div>

                      {stl.disputeReason && (
                        <p className="text-sm text-rose-900 font-extrabold mt-1.5 bg-rose-100 p-2.5 rounded-lg border border-rose-300">
                          Dispute flag: {stl.disputeReason}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100 gap-2">
                    <div className="text-xl font-black text-slate-950 font-mono">
                      {grp?.currency || '₹'}{stl.paidAmount.toFixed(2)}
                    </div>

                    {stl.status === 'REPORTED' && isReceiver && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => confirmPayment(stl.id)}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-all shadow-md shadow-emerald-600/30"
                        >
                          Confirm Receipt
                        </button>
                        <button
                          onClick={() =>
                            setActiveDisputeModal({
                              isOpen: true,
                              settlementId: stl.id,
                            })
                          }
                          className="px-3 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold transition-colors"
                        >
                          Dispute
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      {activeReportModal && (
        <ReportPaymentModal
          isOpen={activeReportModal.isOpen}
          onClose={() => setActiveReportModal(null)}
          groupId={activeReportModal.groupId}
          payerId={activeReportModal.payerId}
          payerName={activeReportModal.payerName}
          receiverId={activeReportModal.receiverId}
          receiverName={activeReportModal.receiverName}
          suggestedAmount={activeReportModal.suggestedAmount}
          currency={activeReportModal.currency}
        />
      )}

      {activeDisputeModal && (
        <DisputeModal
          isOpen={activeDisputeModal.isOpen}
          onClose={() => setActiveDisputeModal(null)}
          settlementId={activeDisputeModal.settlementId}
        />
      )}
    </div>
  );
};
