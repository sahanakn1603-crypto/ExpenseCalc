import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../utils/money';
import {
  ShieldCheck,
  Lock,
  Unlock,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge';

export const AdminDashboard: React.FC = () => {
  const { users, groups, expenses, settlements } = useApp();
  const [userStatuses, setUserStatuses] = useState<Record<string, 'active' | 'suspended'>>({
    'user-shubha': 'active',
    'user-rahul': 'active',
    'user-priya': 'active',
    'user-amit': 'active',
    'user-admin': 'active',
  });

  const toggleStatus = (uid: string) => {
    setUserStatuses((prev) => ({
      ...prev,
      [uid]: prev[uid] === 'active' ? 'suspended' : 'active',
    }));
  };

  const totalVolume = expenses.reduce((s, e) => s + e.totalAmount, 0);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-7 rounded-3xl border-2 border-slate-200 shadow-md">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              Website Administration
            </h1>
            <Badge variant="amber" size="sm">
              Module 15 Spec
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
            Platform governance, registered accounts status, and system activity monitoring
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-800 bg-slate-100 border border-slate-200 px-4 py-2 rounded-xl">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Role: System Administrator</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-md">
          <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">
            Registered Users
          </span>
          <div className="text-3xl font-black text-slate-950 mt-1">{users.length}</div>
          <p className="text-xs font-bold text-emerald-700 mt-1">100% verified identities</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-md">
          <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">
            Total Expense Groups
          </span>
          <div className="text-3xl font-black text-blue-600 mt-1">{groups.length}</div>
          <p className="text-xs font-bold text-slate-500 mt-1">Trips, Roommates, & Dinners</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-md">
          <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">
            Platform Volume
          </span>
          <div className="text-3xl font-black text-slate-950 mt-1 font-mono">
            {formatMoney(totalVolume)}
          </div>
          <p className="text-xs font-bold text-slate-500 mt-1">Recorded shared expenses</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-md">
          <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">
            Settlement Pipeline
          </span>
          <div className="text-3xl font-black text-emerald-600 mt-1">
            {settlements.length}
          </div>
          <p className="text-xs font-bold text-emerald-700 mt-1">Payments reported & confirmed</p>
        </div>
      </div>

      {/* Users Management Table */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border-2 border-slate-200 shadow-md space-y-4">
        <div>
          <h2 className="text-lg font-black text-slate-950">Registered User Accounts</h2>
          <p className="text-xs text-slate-600 font-medium">
            Control platform access, review registration timestamps, and toggle account states
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-slate-200 text-slate-800 font-black uppercase tracking-wider bg-slate-100">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Email & Phone</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4 text-right">Administrative Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {users.map((u) => {
                const status = userStatuses[u.id] || 'active';
                const isActive = status === 'active';

                return (
                  <tr key={u.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={u.avatar}
                          alt={u.name}
                          className="w-9 h-9 rounded-xl object-cover ring-2 ring-slate-200"
                        />
                        <span className="font-black text-slate-950 text-sm">{u.name}</span>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-slate-700">
                      <div className="font-bold">{u.email}</div>
                      <div className="text-xs text-slate-500">{u.phone}</div>
                    </td>

                    <td className="py-4 px-4">
                      <Badge variant={u.role === 'ADMIN' ? 'amber' : 'blue'} size="sm">
                        {u.role}
                      </Badge>
                    </td>

                    <td className="py-4 px-4">
                      <Badge variant={isActive ? 'emerald' : 'coral'} size="sm" dot>
                        {isActive ? 'Active' : 'Suspended'}
                      </Badge>
                    </td>

                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => toggleStatus(u.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black transition-colors ${
                          isActive
                            ? 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                            : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        }`}
                      >
                        {isActive ? (
                          <>
                            <Lock className="w-3.5 h-3.5" /> Suspend
                          </>
                        ) : (
                          <>
                            <Unlock className="w-3.5 h-3.5" /> Activate
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
