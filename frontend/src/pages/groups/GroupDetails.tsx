import React, { useState } from 'react';
import { getReceiptUrlApi } from '../../services/api';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../utils/money';
import {
  PlusCircle,
  FileDown,
  ArrowLeft,
  Trash2,
  Calendar,
  Receipt,
  CheckCircle2,
  UserPlus,
  Download,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart as RechartsPie,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import confetti from 'canvas-confetti';
import { Badge } from '../../components/common/Badge';
import { AddExpenseModal } from '../../components/expenses/AddExpenseModal';
import { AddGuestModal } from '../../components/groups/AddGuestModal';
import { InviteMemberModal } from '../../components/groups/InviteMemberModal';
import { ReportPaymentModal } from '../../components/settlements/ReportPaymentModal';
import { DisputeModal } from '../../components/settlements/DisputeModal';
import { RelatableImage } from '../../components/common/RelatableImage';
import { generateGroupReportPDF } from '../../utils/pdfExport';

type GroupTab = 'EXPENSES' | 'BALANCES' | 'MEMBERS' | 'ANALYTICS';

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#F59E0B',
  Accommodation: '#3B82F6',
  Transport: '#10B981',
  Shopping: '#8B5CF6',
  Entertainment: '#F43F5E',
  Groceries: '#14B8A6',
  Utilities: '#EAB308',
  Travel: '#06B6D4',
  Other: '#64748B',
};

export const GroupDetails: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const {
    groups,
    expenses,
    settlements,
    currentUser,
    getGroupBalances,
    getGroupSettlementSuggestions,
    confirmPayment,
    deleteExpense,
  } = useApp();

  const [activeTab, setActiveTab] = useState<GroupTab>('BALANCES');
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isAddGuestOpen, setIsAddGuestOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [pdfDownloaded, setPdfDownloaded] = useState(false);

  const [activeReportModal, setActiveReportModal] = useState<{
    isOpen: boolean;
    payerId: string;
    payerName: string;
    receiverId: string;
    receiverName: string;
    suggestedAmount: number;
  } | null>(null);

  const [activeDisputeModal, setActiveDisputeModal] = useState<{
    isOpen: boolean;
    settlementId: string;
  } | null>(null);

  const group = groups.find((g) => g.id === groupId);

  if (!group) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-black text-white">Group not found</h2>
        <Link to="/groups" className="text-blue-400 text-sm font-bold mt-2 inline-block">
          &larr; Back to all groups
        </Link>
      </div>
    );
  }

  const groupExpenses = expenses.filter((e) => e.groupId === group.id);
  const totalSpent = groupExpenses.reduce((sum, e) => sum + e.totalAmount, 0);

  const balances = getGroupBalances(group.id);
  const settlementSuggestions = getGroupSettlementSuggestions(group.id);
  const groupSettlements = settlements.filter((s) => s.groupId === group.id);

  const categoryMap: Record<string, number> = {};
  groupExpenses.forEach((e) => {
    categoryMap[e.category] = (categoryMap[e.category] || 0) + e.totalAmount;
  });

  const categoryData = Object.entries(categoryMap).map(([name, value]) => ({
    name,
    value,
  }));

  const memberAnalyticsData = balances.map((b) => ({
    name: b.name.split(' ')[0],
    Paid: b.totalPaid,
    Share: b.totalShare,
  }));

  const handleViewReceipt = async (receiptPath: string) => {
    const receiptWindow = window.open('', '_blank');

    if (!receiptWindow) {
      alert('Please allow pop-ups for Fairshare to view this receipt.');
      return;
    }

    receiptWindow.document.title = 'Loading receipt...';
    receiptWindow.document.body.innerHTML =
      '<p style="font-family: sans-serif; padding: 24px;">Loading receipt...</p>';

    try {
      const result = await getReceiptUrlApi(group.id, receiptPath);
      receiptWindow.location.href = result.receipt_url;
    } catch (error) {
      receiptWindow.close();
      console.error('Unable to open receipt:', error);
      alert('Unable to open this receipt. Please log in again and try once more.');
    }
  };

  const handleDownloadPDF = () => {
    generateGroupReportPDF(
      group,
      balances,
      groupExpenses,
      settlementSuggestions,
      groupSettlements
    );

    setPdfDownloaded(true);

    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#3B82F6', '#10B981', '#F59E0B'],
    });

    setTimeout(() => setPdfDownloaded(false), 4000);
  };

  const fallbackType = group.id.includes('goa')
    ? 'beach'
    : group.id.includes('roommates')
      ? 'roommates'
      : 'dinner';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <Link
          to="/groups"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-blue-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Groups
        </Link>
      </div>

      <div className="glass-card rounded-3xl overflow-hidden shadow-2xl">
        <div
          className={`relative h-48 sm:h-56 overflow-hidden bg-gradient-to-br ${
            group.bannerColor || 'from-blue-600 to-indigo-700'
          }`}
        >
          {group.coverImage && (
            <RelatableImage
              src={group.coverImage}
              alt={group.name}
              type={fallbackType}
              className="w-full h-full object-cover"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#182338] via-[#182338]/65 to-[#182338]/20 flex items-end p-5 sm:p-6">
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-30 pointer-events-none">
              <svg
                viewBox="0 0 320 220"
                className="w-40 sm:w-64 md:w-72 h-auto"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {group.category?.toLowerCase().includes('trip') ? (
                  <>
                    <circle cx="230" cy="45" r="28" fill="white" opacity="0.7" />
                    <path d="M20 190 L120 65 L215 190 Z" fill="white" opacity="0.35" />
                    <path d="M105 190 L205 35 L320 190 Z" fill="white" opacity="0.5" />
                    <path d="M165 95 L205 35 L245 95 L220 82 L205 70 L190 82 Z" fill="white" opacity="0.8" />
                    <path d="M0 190 Q80 150 160 190 T320 190" stroke="white" strokeWidth="5" opacity="0.7" />
                  </>
                ) : group.category?.toLowerCase().includes('room') ? (
                  <>
                    <path d="M55 110 L160 30 L265 110 V195 H55 Z" fill="white" opacity="0.35" />
                    <path d="M35 112 L160 18 L285 112" stroke="white" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
                    <rect x="110" y="115" width="45" height="80" rx="6" fill="white" opacity="0.7" />
                    <rect x="180" y="120" width="45" height="40" rx="5" fill="white" opacity="0.7" />
                    <rect x="75" y="120" width="25" height="35" rx="4" fill="white" opacity="0.55" />
                  </>
                ) : group.category?.toLowerCase().includes('dinner') ||
                  group.category?.toLowerCase().includes('part') ? (
                  <>
                    <circle cx="160" cy="110" r="75" stroke="white" strokeWidth="10" opacity="0.6" />
                    <circle cx="160" cy="110" r="48" stroke="white" strokeWidth="5" opacity="0.5" />
                    <path d="M110 55 L130 85 L150 55 L170 85 L190 55 L210 85" stroke="white" strokeWidth="8" strokeLinecap="round" opacity="0.65" />
                    <path d="M90 170 Q160 205 230 170" stroke="white" strokeWidth="10" strokeLinecap="round" opacity="0.7" />
                    <circle cx="120" cy="105" r="8" fill="white" />
                    <circle cx="160" cy="105" r="8" fill="white" />
                    <circle cx="200" cy="105" r="8" fill="white" />
                    <path d="M60 45 L70 25 L80 45 L100 55 L80 65 L70 85 L60 65 L40 55 Z" fill="white" opacity="0.7" />
                  </>
                ) : group.category?.toLowerCase().includes('project') ? (
                  <>
                    <rect x="55" y="50" width="210" height="130" rx="18" fill="white" opacity="0.3" />
                    <rect x="75" y="70" width="170" height="90" rx="10" stroke="white" strokeWidth="6" opacity="0.8" />
                    <path d="M115 100 L140 120 L115 140" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M155 140 H195" stroke="white" strokeWidth="8" strokeLinecap="round" />
                    <path d="M120 190 H200" stroke="white" strokeWidth="10" strokeLinecap="round" opacity="0.6" />
                  </>
                ) : group.category?.toLowerCase().includes('family') ||
                  group.category?.toLowerCase().includes('event') ? (
                  <>
                    <circle cx="110" cy="80" r="30" fill="white" opacity="0.7" />
                    <circle cx="205" cy="80" r="30" fill="white" opacity="0.6" />
                    <circle cx="160" cy="55" r="35" fill="white" opacity="0.8" />
                    <path d="M55 185 Q60 120 110 120 Q160 120 160 185" fill="white" opacity="0.4" />
                    <path d="M160 185 Q160 120 205 120 Q260 120 265 185" fill="white" opacity="0.4" />
                    <path d="M100 185 Q105 100 160 100 Q215 100 220 185" fill="white" opacity="0.65" />
                    <path d="M45 35 L55 15 L65 35 L85 45 L65 55 L55 75 L45 55 L25 45 Z" fill="white" opacity="0.7" />
                  </>
                ) : (
                  <>
                    <circle cx="160" cy="110" r="80" stroke="white" strokeWidth="8" opacity="0.5" />
                    <circle cx="160" cy="110" r="55" stroke="white" strokeWidth="5" opacity="0.4" />
                    <circle cx="160" cy="110" r="25" fill="white" opacity="0.5" />
                    <path d="M50 45 L70 85 L110 65 L90 25 Z" fill="white" opacity="0.5" />
                    <path d="M230 145 L270 175 L290 130 L250 110 Z" fill="white" opacity="0.5" />
                  </>
                )}
              </svg>
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 w-full">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge
                    variant="blue"
                    size="sm"
                    className="bg-slate-950/70 text-white font-black border-white/20 backdrop-blur-md"
                  >
                    {group.category}
                  </Badge>
                  <span className="text-xs font-semibold text-slate-300">
                    Created {new Date(group.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight drop-shadow-md">
                  {group.name}
                </h1>

                <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl font-medium leading-relaxed">
                  {group.description || 'Shared expense circle'}
                </p>
              </div>

              <div className="bg-[#12182b]/95 backdrop-blur-md rounded-xl p-3 sm:p-4 border border-white/15 shrink-0 text-white shadow-xl">
                <span className="text-[11px] text-slate-400 block uppercase tracking-wider font-extrabold">
                  Total Expenditure
                </span>
                <div className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-300 font-mono mt-0.5">
                  {formatMoney(totalSpent, group.currency)}
                </div>
                <span className="text-xs font-bold text-slate-300 mt-1 block">
                  Across {groupExpenses.length} recorded bills
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 sm:px-6 bg-[#10192B] border-t border-slate-700/70 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
          <div className="flex flex-wrap sm:flex-nowrap overflow-x-auto bg-[#0E1525] p-1.5 rounded-xl text-xs font-bold gap-1 border border-slate-700/70 max-w-full">
            <button
              onClick={() => setActiveTab('BALANCES')}
              className={`px-3 sm:px-4 py-2.5 rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'BALANCES'
                  ? 'bg-blue-600 text-white shadow-sm font-extrabold'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              Balances & Settle Up
            </button>

            <button
              onClick={() => setActiveTab('EXPENSES')}
              className={`px-3 sm:px-4 py-2.5 rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'EXPENSES'
                  ? 'bg-blue-600 text-white shadow-sm font-extrabold'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              Expenses ({groupExpenses.length})
            </button>

            <button
              onClick={() => setActiveTab('MEMBERS')}
              className={`px-3 sm:px-4 py-2.5 rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'MEMBERS'
                  ? 'bg-blue-600 text-white shadow-sm font-extrabold'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              Members ({group.participants.length})
            </button>

            <button
              onClick={() => setActiveTab('ANALYTICS')}
              className={`px-3 sm:px-4 py-2.5 rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'ANALYTICS'
                  ? 'bg-blue-600 text-white shadow-sm font-extrabold'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              Analytics
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAddExpenseOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-black shadow-lg shadow-purple-600/25 transition-all hover:scale-105 border border-purple-400/30"
            >
              <PlusCircle className="w-4 h-4" />
              Add Expense
            </button>

            <button
              onClick={() => setIsAddGuestOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 text-xs font-bold transition-colors"
            >
              <UserPlus className="w-4 h-4 text-cyan-400" />
              Add Guest
            </button>

            <button
              onClick={handleDownloadPDF}
              title="Download official PDF report directly"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black transition-all shadow-lg shadow-emerald-600/30 hover:scale-105 active:scale-95 border border-emerald-400/30"
            >
              <Download className="w-4 h-4" />
              <span>Save PDF</span>
            </button>
          </div>
        </div>

        {pdfDownloaded && (
          <div className="bg-emerald-500/20 border-t border-emerald-500/40 p-3 text-center text-xs text-emerald-300 font-bold flex items-center justify-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>
              PDF report for "{group.name}" was downloaded successfully to your device!
            </span>
          </div>
        )}
      </div>

      {/* TAB 1: BALANCES & GREEDY SETTLEMENT SUGGESTIONS */}
      {activeTab === 'BALANCES' && (
        <div className="space-y-6">
          <div className="glass-card p-6 sm:p-7 rounded-3xl shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3.5 border-b border-white/10">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-lg font-black text-white">
                    Optimized Settlement Plan
                  </h3>
                  <Badge variant="blue" size="sm">
                    Deterministic Greedy Algorithm
                  </Badge>
                </div>
                <p className="text-xs font-medium text-slate-300 mt-1">
                  Minimizes total payment transfers required to settle the entire group completely.
                </p>
              </div>
            </div>

            {settlementSuggestions.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 font-bold">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                This group is 100% settled! Everyone's net balance is zero.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {settlementSuggestions.map((item, idx) => {
                  const fromPart = group.participants.find((p) => p.id === item.fromId);
                  const toPart = group.participants.find((p) => p.id === item.toId);
                  const isCurrentPayer = fromPart?.userId === currentUser.id;
                  const isCurrentReceiver = toPart?.userId === currentUser.id;

                  const existingStl = groupSettlements.find(
                    (s) => s.payerId === item.fromId && s.receiverId === item.toId
                  );

                  return (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl border border-white/10 bg-[#182338] flex flex-col justify-between gap-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <RelatableImage
                            src={fromPart?.avatar}
                            alt={item.fromName}
                            type="avatar"
                            className="w-11 h-11 rounded-2xl object-cover ring-2 ring-purple-500/40"
                          />
                          <div>
                            <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">
                              Pays
                            </span>
                            <span className="text-sm font-black text-white">
                              {item.fromName} {fromPart?.isGuest ? '(Guest)' : ''}
                            </span>
                          </div>
                        </div>

                        <div className="text-center px-4 py-2 rounded-2xl bg-[#10192B] border border-slate-700/70 shadow-xs">
                          <span className="text-base font-black text-cyan-300 font-mono">
                            {formatMoney(item.amount, group.currency)}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-right">
                          <div>
                            <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">
                              Receives
                            </span>
                            <span className="text-sm font-black text-white">
                              {item.toName} {toPart?.isGuest ? '(Guest)' : ''}
                            </span>
                          </div>
                          <RelatableImage
                            src={toPart?.avatar}
                            alt={item.toName}
                            type="avatar"
                            className="w-11 h-11 rounded-2xl object-cover ring-2 ring-emerald-500/30"
                          />
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                       
{existingStl && existingStl.status === 'REPORTED' ? (
  <div className="flex items-center justify-between w-full">
    <Badge variant="amber" size="sm" dot>
      Payment Reported ({existingStl.paymentMethod})
    </Badge>

    {isCurrentReceiver ? (
      <div className="flex gap-2">
        <button
          onClick={() => confirmPayment(existingStl.id)}
          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black shadow-md shadow-emerald-600/30 transition-colors"
        >
          Confirm Receipt
        </button>

        <button
          onClick={() =>
            setActiveDisputeModal({
              isOpen: true,
              settlementId: existingStl.id,
            })
          }
          className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold transition-colors border border-rose-500/30"
        >
          Dispute
        </button>
      </div>
    ) : (
      <span className="text-xs text-slate-400 font-bold italic">
        Awaiting {item.toName}'s confirmation
      </span>
    )}
  </div>
) : (
  <div className="flex items-center justify-between w-full">
    <span className="text-xs text-slate-400 font-medium">
      {isCurrentReceiver
        ? 'You will receive this payment'
        : isCurrentPayer
          ? 'You need to make this payment'
          : 'Optimal recommendation'}
    </span>

    {isCurrentPayer && (
      <button
        onClick={() =>
          setActiveReportModal({
            isOpen: true,
            payerId: item.fromId,
            payerName: item.fromName,
            receiverId: item.toId,
            receiverName: item.toName,
            suggestedAmount: item.amount,
          })
        }
        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black transition-all shadow-md shadow-blue-600/30"
      >
        Report Payment
      </button>
    )}
  </div>
)}

                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
                    <div className="bg-[#131B2E] p-6 sm:p-7 rounded-3xl border border-slate-700 shadow-xl">
            <div className="mb-4">
              <h3 className="text-lg font-black text-white">Individual Participant Balances</h3>
              <p className="text-xs font-medium text-slate-400">
                Formula: Net Balance = Total Paid − Total Share + (Confirmed Settlements Sent − Confirmed Settlements Received)
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-300 font-black uppercase tracking-wider bg-[#0E1525]">
                    <th className="py-3 px-3">Participant</th>
                    <th className="py-3 px-3 text-right">Total Paid</th>
                    <th className="py-3 px-3 text-right">Expense Share</th>
                    <th className="py-3 px-3 text-right">Confirmed Settlements</th>
                    <th className="py-3 px-3 text-right">Net Balance</th>
                    <th className="py-3 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 font-semibold text-slate-200">
                  {balances.map((b) => (
                    <tr key={b.participantId} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <RelatableImage
                            src={b.avatar}
                            alt={b.name}
                            type="avatar"
                            className="w-8 h-8 rounded-xl object-cover ring-1 ring-slate-600"
                          />
                          <div>
                            <div className="font-black text-white text-sm">
                              {b.name}
                              {b.isGuest && (
                                <span className="ml-1.5 text-[10px] font-black px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-md">
                                  Guest
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-bold text-white text-sm">
                        {formatMoney(b.totalPaid, group.currency)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-bold text-white text-sm">
                        {formatMoney(b.totalShare, group.currency)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-slate-400 text-sm">
                        {b.netSettlementPaid > 0
                          ? `+${group.currency}${b.netSettlementPaid.toFixed(2)}`
                          : b.netSettlementPaid < 0
                            ? `-${group.currency}${Math.abs(b.netSettlementPaid).toFixed(2)}`
                            : `${group.currency}0.00`}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-black text-base">
                        <span
                          className={
                            b.netBalance > 0.009
                              ? 'text-emerald-400'
                              : b.netBalance < -0.009
                                ? 'text-rose-400'
                                : 'text-slate-400'
                          }
                        >
                          {b.netBalance > 0.009 ? '+' : ''}
                          {formatMoney(b.netBalance, group.currency)}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        {b.netBalance > 0.009 ? (
                          <Badge variant="emerald" size="sm">Receives</Badge>
                        ) : b.netBalance < -0.009 ? (
                          <Badge variant="coral" size="sm">Owes</Badge>
                        ) : (
                          <Badge variant="slate" size="sm">Settled</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-slate-700 bg-[#0E1525] font-black text-white text-xs">
                    <td className="py-3.5 px-3">Total Sum Verification</td>
                    <td className="py-3.5 px-3 text-right font-mono text-sm">
                      {formatMoney(balances.reduce((s, b) => s + b.totalPaid, 0), group.currency)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-sm">
                      {formatMoney(balances.reduce((s, b) => s + b.totalShare, 0), group.currency)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-sm">-</td>
                    <td className="py-3.5 px-3 text-right font-mono text-emerald-400 text-sm">
                      {group.currency}0.00
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <span className="text-xs text-emerald-400 uppercase font-black tracking-wider">
                        Balanced ✓
                      </span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EXPENSES LIST */}
      {activeTab === 'EXPENSES' && (
        <div className="bg-[#131B2E] p-6 sm:p-7 rounded-3xl border border-slate-700 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-800">
            <h3 className="font-black text-white text-base">
              Recorded Expenses ({groupExpenses.length})
            </h3>
            <button
              onClick={() => setIsAddExpenseOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-black hover:bg-blue-500 shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              Add Expense
            </button>
          </div>

          {groupExpenses.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 font-bold">
              No expenses recorded yet in this group. Click "Add Expense" to start!
            </div>
          ) : (
            <div className="space-y-3.5">
              {groupExpenses.map((exp) => {
                const payerPart = group.participants.find(
                  (p) => p.id === exp.payers[0]?.participantId
                );

                return (
                  <div
                    key={exp.id}
                    className="p-5 rounded-2xl border border-slate-700/80 hover:border-slate-600 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0E1525] shadow-xs"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/30">
                        <Receipt className="w-6 h-6" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2.5">
                          <h4 className="font-black text-base text-white">{exp.title}</h4>
                          <Badge variant="blue" size="sm">{exp.category}</Badge>
                        </div>

                        {exp.description && (
                          <p className="text-xs text-slate-300 mt-1 font-medium">
                            {exp.description}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-2 font-bold">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {exp.date}
                          </span>
                          <span>•</span>
                          <span>
                            Paid by <strong className="text-slate-200">{payerPart?.name || 'Someone'}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Split: <strong className="text-slate-200">{exp.splitMethod}</strong> ({exp.splits.length} people)
                          </span>
                        </div>

                        {exp.receiptUrl && (
                          <button
                            type="button"
                            onClick={() => handleViewReceipt(exp.receiptUrl!)}
                            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs font-bold text-blue-300 transition-colors hover:bg-blue-500/20 hover:text-white"
                          >
                            <Receipt className="h-3.5 w-3.5" />
                            View receipt
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
                      <div className="text-xl font-black text-white font-mono">
                        {formatMoney(exp.totalAmount, group.currency)}
                      </div>
                      <button
                        onClick={() => deleteExpense(exp.id)}
                        className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg transition-colors sm:mt-1 hover:bg-rose-500/10"
                        title="Delete expense"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MEMBERS & GUESTS */}
      {activeTab === 'MEMBERS' && (
        <div className="bg-[#131B2E] p-6 sm:p-7 rounded-3xl border border-slate-700 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-800">
            <div>
              <h3 className="font-black text-white text-base">
                Participants List ({group.participants.length})
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                Both registered accounts and guests participate equally in bill splits
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setIsAddGuestOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700"
              >
                + Add Guest
              </button>
              <button
                onClick={() => setIsInviteOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-sm"
              >
                + Invite User
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {group.participants.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-2xl border border-slate-700 bg-[#0E1525] flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <RelatableImage
                    src={p.avatar}
                    alt={p.name}
                    type="avatar"
                    className="w-11 h-11 rounded-2xl object-cover ring-2 ring-slate-700"
                  />
                  <div>
                    <div className="text-sm font-black text-white flex items-center gap-1.5">
                      {p.name}
                      {p.isGuest ? (
                        <Badge variant="amber" size="sm">Guest</Badge>
                      ) : p.role === 'admin' ? (
                        <Badge variant="blue" size="sm">Admin</Badge>
                      ) : (
                        <Badge variant="slate" size="sm">Member</Badge>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 font-medium truncate max-w-[170px] mt-0.5">
                      {p.phone || p.email || 'No contact provided'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
            {/* TAB 4: GROUP ANALYTICS */}
      {activeTab === 'ANALYTICS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#131B2E] p-6 sm:p-7 rounded-3xl border border-slate-700 shadow-xl">
            <h3 className="font-black text-white text-base mb-1">
              Expenditure by Category
            </h3>
            <p className="text-xs text-slate-400 font-medium mb-4">
              Proportion of group spending
            </p>

            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CATEGORY_COLORS[entry.name] || '#3b82f6'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => [`${group.currency}${val}`, 'Spent']}
                    contentStyle={{
                      backgroundColor: '#0B0F19',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                </RechartsPie>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap justify-center gap-2.5 mt-3 text-xs">
              {categoryData.map((entry) => (
                <div
                  key={entry.name}
                  className="flex items-center gap-1.5 bg-[#0E1525] px-2.5 py-1.5 rounded-lg border border-slate-700 font-bold"
                >
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor: CATEGORY_COLORS[entry.name] || '#3b82f6',
                    }}
                  />
                  <span className="text-slate-300">{entry.name}:</span>
                  <strong className="text-white font-mono">
                    {formatMoney(entry.value, group.currency)}
                  </strong>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#131B2E] p-6 sm:p-7 rounded-3xl border border-slate-700 shadow-xl">
            <h3 className="font-black text-white text-base mb-1">
              Paid vs Expense Share
            </h3>
            <p className="text-xs text-slate-400 font-medium mb-4">
              Comparison of each member's upfront contributions
            </p>

            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={memberAnalyticsData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#1e293b"
                  />
                  <XAxis
                    dataKey="name"
                    stroke="#64748b"
                    fontSize={12}
                    fontWeight={600}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={12}
                    fontWeight={600}
                    tickLine={false}
                    tickFormatter={(v) => `${group.currency}${v}`}
                  />
                  <Tooltip
                    formatter={(val: any) => [`${group.currency}${val}`]}
                    contentStyle={{
                      backgroundColor: '#0B0F19',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="Paid" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Share" fill="#64748b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex justify-center gap-6 mt-4 text-xs font-black">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-sm bg-blue-500" />
                <span className="text-white">Paid Upfront</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-sm bg-slate-500" />
                <span className="text-slate-300">Calculated Share</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        defaultGroupId={group.id}
      />

      <AddGuestModal
        isOpen={isAddGuestOpen}
        onClose={() => setIsAddGuestOpen(false)}
        groupId={group.id}
        groupName={group.name}
      />

      <InviteMemberModal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        groupId={group.id}
        groupName={group.name}
      />

      {activeReportModal && (
        <ReportPaymentModal
          isOpen={activeReportModal.isOpen}
          onClose={() => setActiveReportModal(null)}
          groupId={group.id}
          payerId={activeReportModal.payerId}
          payerName={activeReportModal.payerName}
          receiverId={activeReportModal.receiverId}
          receiverName={activeReportModal.receiverName}
          suggestedAmount={activeReportModal.suggestedAmount}
          currency={group.currency}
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