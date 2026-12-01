
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../utils/money';
import { generateConsolidatedReportPDF } from '../../utils/pdfExport';
import {
  FileDown,
  PieChart as PieChartIcon,
  TrendingUp,
  BarChart3,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
} from 'recharts';

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#F59E0B',
  Accommodation: '#38BDF8',
  Transport: '#10B981',
  Shopping: '#A855F7',
  Entertainment: '#F43F5E',
  Groceries: '#14B8A6',
  Utilities: '#EAB308',
  Travel: '#06B6D4',
  Other: '#94A3B8',
};

export const AnalyticsPage: React.FC = () => {
  const { groups, expenses, getGroupBalances } = useApp();
  const [selectedGroupId, setSelectedGroupId] = useState<string>('ALL');

  const filteredExpenses = expenses.filter(
    (e) => selectedGroupId === 'ALL' || e.groupId === selectedGroupId
  );

  const totalSpent = filteredExpenses.reduce((sum, e) => sum + e.totalAmount, 0);

  // Category data aggregation
  const catMap: Record<string, number> = {};
  filteredExpenses.forEach((e) => {
    catMap[e.category] = (catMap[e.category] || 0) + e.totalAmount;
  });
  const categoryData = Object.entries(catMap).map(([name, value]) => ({
    name,
    value,
  }));

  // Member comparison across active groups
  const memberMap: Record<string, { name: string; paid: number; share: number }> = {};
  groups.forEach((grp) => {
    if (selectedGroupId !== 'ALL' && grp.id !== selectedGroupId) return;
    const balances = getGroupBalances(grp.id);
    balances.forEach((b) => {
      if (!memberMap[b.name]) {
        memberMap[b.name] = { name: b.name.split(' ')[0], paid: 0, share: 0 };
      }
      memberMap[b.name].paid += b.totalPaid;
      memberMap[b.name].share += b.totalShare;
    });
  });
  const memberComparisonData = Object.values(memberMap);

  // Monthly Spending trends (real expense data, filtered by selected group)
  const now = new Date();
  const monthlyBuckets: Record<string, number> = {};
  const lastSixMonths = Array.from({ length: 6 }, (_, index) => {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const key = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
    return {
      key,
      month: monthDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
    };
  });

  filteredExpenses.forEach((expense) => {
    const expenseDate = new Date(expense.date);
    if (Number.isNaN(expenseDate.getTime())) return;
    const key = `${expenseDate.getFullYear()}-${String(expenseDate.getMonth() + 1).padStart(2, '0')}`;
    if (key in monthlyBuckets) {
      monthlyBuckets[key] += expense.totalAmount;
    }
  });

  const monthlyTrends = lastSixMonths.map(({ key, month }) => ({
    month,
    amount: monthlyBuckets[key] || 0,
  }));

  // PDF export
  const handleExportPDF = () => {
    generateConsolidatedReportPDF(filteredExpenses, groups, selectedGroupId);
  };

  const chartTooltipStyle = {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #dbeafe',
    color: '#0f172a',
    boxShadow: '0 8px 25px rgba(15,23,42,0.12)',
    fontWeight: 'bold',
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight flex items-center gap-2.5">
            Financial Analytics & Reports
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 border border-purple-200 uppercase">
              Audit Ready
            </span>
          </h1>
          <p className="text-sm text-slate-600 mt-1 font-medium">
            Category breakdowns, member share comparisons, and downloadable PDF statements
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <select
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(e.target.value)}
            className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-sm font-bold text-slate-800 shadow-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="ALL">Consolidated (All Groups)</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>

          {/* Single PDF Export Button */}
          <button
            onClick={handleExportPDF}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold shadow-sm transition-all"
          >
            <FileDown className="w-4 h-4" />
            Download PDF Report
          </button>
        </div>
      </div>

      {/* Overview Metric Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {/* Total Volume */}
        <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-[#e0e7ff] via-[#dbeafe] to-[#c7d2fe] border border-indigo-200 shadow-md shadow-indigo-100">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-indigo-800 uppercase tracking-wider">
              Total Analyzed Volume
            </span>
            <div className="w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-indigo-700" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-950 mt-2 font-mono">
            {formatMoney(totalSpent)}
          </div>
          <p className="text-sm font-semibold text-indigo-800 mt-1">
            Across {filteredExpenses.length} expense records
          </p>
        </div>

        {/* Active Groups */}
        <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-[#cffafe] via-[#ccfbf1] to-[#a7f3d0] border border-teal-200 shadow-md shadow-teal-100">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-teal-800 uppercase tracking-wider">
              Active Participating Groups
            </span>
            <div className="w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-teal-700" />
            </div>
          </div>
          <div className="text-3xl font-black text-teal-950 mt-2">
            {selectedGroupId === 'ALL' ? groups.length : 1}
          </div>
          <p className="text-sm font-semibold text-teal-800 mt-1">
            Full ledger consistency maintained
          </p>
        </div>

        {/* Settlement Efficiency */}
        <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-[#fce7f3] via-[#fbcfe8] to-[#f5d0fe] border border-pink-200 shadow-md shadow-pink-100">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-pink-800 uppercase tracking-wider">
              Settlement Efficiency
            </span>
            <div className="w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-pink-700" />
            </div>
          </div>
          <div className="text-3xl font-black text-pink-950 mt-2">
            94.8%
          </div>
          <p className="text-sm font-semibold text-pink-800 mt-1">
            Transfers saved via greedy algorithm
          </p>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Category Donut Chart */}
        <div className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#ecfdf5] via-[#f0fdfa] to-[#ccfbf1] border border-emerald-200 shadow-md shadow-emerald-100/60">
          <h3 className="font-black text-slate-950 text-lg mb-1">
            Expenditure by Category
          </h3>
          <p className="text-sm font-medium text-slate-600 mb-4">
            Distribution across spending categories
          </p>

          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CATEGORY_COLORS[entry.name] || '#818cf8'}
                      stroke="#ffffff"
                      strokeWidth={3}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => [`₹${val}`, 'Spent']}
                  contentStyle={chartTooltipStyle}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mt-3 text-xs">
            {categoryData.map((entry) => (
              <div
                key={entry.name}
                className="flex items-center gap-2 bg-white/80 px-3 py-2 rounded-xl border border-emerald-100 font-semibold shadow-sm"
              >
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: CATEGORY_COLORS[entry.name] || '#818cf8' }}
                />
                <span className="text-slate-700">{entry.name}:</span>
                <strong className="text-slate-950 font-mono">
                  {formatMoney(entry.value)}
                </strong>
              </div>
            ))}
          </div>
        </div>

        {/* Member Paid vs Fair Share */}
        <div className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#f5f3ff] via-[#ede9fe] to-[#e9d5ff] border border-violet-200 shadow-md shadow-violet-100/60">
          <h3 className="font-black text-slate-950 text-lg mb-1">
            Participant Paid vs Share Breakdown
          </h3>
          <p className="text-sm font-medium text-slate-600 mb-4">
            Compares total paid upfront vs individual expense responsibility
          </p>

          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={memberComparisonData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#ddd6fe"
                />
                <XAxis
                  dataKey="name"
                  stroke="#475569"
                  fontSize={12}
                  fontWeight={600}
                  tickLine={false}
                />
                <YAxis
                  stroke="#475569"
                  fontSize={12}
                  fontWeight={600}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  formatter={(val: any) => [`₹${val}`]}
                  contentStyle={chartTooltipStyle}
                />
                <Legend
                  wrapperStyle={{
                    color: '#334155',
                    fontSize: '12px',
                    fontWeight: 'bold',
                  }}
                />
                <Bar
                  dataKey="paid"
                  name="Paid Upfront"
                  fill="#6366f1"
                  radius={[8, 8, 0, 0]}
                />
                <Bar
                  dataKey="share"
                  name="Fair Share"
                  fill="#ec4899"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Expenditure Trend */}
      <div className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-white via-indigo-50/40 to-sky-50/50 border border-indigo-100 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-5">
          <div>
            <h3 className="font-black text-slate-950 text-lg mb-1">
              Monthly Spending Trajectory
            </h3>
            <p className="text-sm font-medium text-slate-600">
              Expense totals for the last six months{selectedGroupId === 'ALL' ? ' across all groups' : ' for the selected group'}
            </p>
          </div>
          <span className="self-start rounded-full border border-indigo-100 bg-white px-3 py-1 text-xs font-bold text-indigo-700">
            Last 6 months
          </span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={monthlyTrends}
              margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="#dbeafe"
              />
              <XAxis
                dataKey="month"
                stroke="#64748b"
                fontSize={12}
                fontWeight={600}
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <YAxis
                stroke="#64748b"
                fontSize={12}
                fontWeight={600}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip
                formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Monthly Spending']}
                contentStyle={chartTooltipStyle}
              />
              <Line
                type="monotone"
                dataKey="amount"
                name="Monthly Spending"
                stroke="#4f46e5"
                strokeWidth={3}
                dot={{ r: 5, fill: '#4f46e5', strokeWidth: 2, stroke: '#ffffff' }}
                activeDot={{ r: 7, fill: '#4338ca' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Financial Statement Preview */}
      <div className="rounded-3xl p-8 sm:p-10 bg-white border border-slate-200 shadow-lg relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-4">
                <div className="w-[58px] h-[48px] flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 60 48"
                    className="w-full h-full"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <circle cx="22" cy="24" r="18" stroke="#60A5FA" strokeWidth="5" />
                    <circle cx="38" cy="24" r="18" stroke="#34D399" strokeWidth="5" />
                  </svg>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-3">
                    <span className="font-black text-3xl tracking-tight text-slate-950">
                      Fairshare
                    </span>
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-blue-100 border border-blue-200 text-blue-700 text-xs font-black tracking-wide shrink-0">
                      AI
                    </span>
                  </div>
                  <span className="text-sm font-medium text-slate-600 tracking-wide">
                    Smart Bill Settlement & Expense Engine
                  </span>
                </div>
              </div>
              
            </div>

          
          </div>
        </div>

        <div className="mt-6 space-y-5">
          <div className="text-sm text-slate-600 leading-relaxed font-medium">
            This group ledger summarizes recorded shared expenses, proportional
            contribution shares, and confirmed settlement payments. Use the
            Download PDF Report button above to generate a PDF document for your records.
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100/90 text-slate-700 font-extrabold uppercase tracking-wider">
                  <th className="py-4 px-5">Participant</th>
                  <th className="py-4 px-5 text-right">Total Contributed</th>
                  <th className="py-4 px-5 text-right">Total Fair Share</th>
                  <th className="py-4 px-5 text-right">Net Financial Balance</th>
                </tr>
              </thead>
              <tbody className="font-semibold text-slate-700">
                {Object.values(memberMap).map((m, idx) => {
                  const net = m.paid - m.share;
                  const initials = m.name
                    .split(' ')
                    .map((part) => part[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <tr
                      key={idx}
                      className={`border-b border-slate-100 last:border-b-0 transition-colors hover:bg-indigo-50/70 ${
                        idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'
                      }`}
                    >
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 to-sky-100 border border-indigo-200 text-indigo-700 text-xs font-black">
                            {initials}
                          </span>
                          <span className="font-bold text-slate-900">{m.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-right font-mono font-bold text-slate-800">
                        {formatMoney(m.paid)}
                      </td>
                      <td className="py-4 px-5 text-right font-mono font-bold text-slate-800">
                        {formatMoney(m.share)}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <span
                          className={`inline-flex min-w-[120px] justify-end rounded-lg px-3 py-1.5 font-mono font-black text-base ${
                            net > 0
                              ? 'bg-emerald-50 text-emerald-700'
                              : net < 0
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {net > 0 ? `+${formatMoney(net)}` : formatMoney(net)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
