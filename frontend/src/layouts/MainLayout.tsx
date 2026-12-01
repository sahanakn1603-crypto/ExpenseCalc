import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { AddExpenseModal } from '../components/expenses/AddExpenseModal';
import { AiChatDrawer } from '../components/assistant/AiChatDrawer';
import { Sparkles } from 'lucide-react';

export const MainLayout: React.FC = () => {
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      {/* Dynamic ambient background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-600/20 rounded-full blur-[128px] animate-pulse" />
        <div className="absolute top-1/4 -right-40 w-96 h-96 bg-pink-600/20 rounded-full blur-[128px]" />
        <div className="absolute top-2/3 left-1/3 w-[30rem] h-[30rem] bg-indigo-600/15 rounded-full blur-[140px]" />
        <div className="absolute -bottom-40 right-1/4 w-96 h-96 bg-cyan-600/20 rounded-full blur-[128px]" />
      </div>

      {/* Navbar */}
      <Navbar
        onOpenAddExpense={() => setIsAddExpenseOpen(true)}
        onOpenAiChat={() => setIsAiDrawerOpen(true)}
      />

      {/* Main Page Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 z-0">
        <Outlet context={{ openAddExpense: () => setIsAddExpenseOpen(true) }} />
      </main>

      {/* Modals & Drawers */}
      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
      />

      <AiChatDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
      />

      {/* Floating AI Assistant */}
      <button
        onClick={() => setIsAiDrawerOpen(true)}
        className="fixed bottom-6 right-6 z-30 flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-xs sm:text-sm shadow-2xl shadow-purple-600/40 hover:scale-105 active:scale-95 transition-all border border-purple-300/40 group"
      >
        <div className="relative">
          <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
        </div>
        <span className="tracking-wide">Ask Fairshare AI</span>
      </button>

      {/* Footer */}
      <footer className="mt-auto border-t border-white/10 bg-[#0d1224]/80 backdrop-blur-xl py-8 text-xs text-slate-400 font-medium">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-black shadow-md shadow-indigo-500/30">
              FS
            </div>
            <div>
              <span className="font-black text-white text-sm">Fairshare</span>
              <p className="text-[11px] text-slate-400">
                Automated Group Expense Splitter & Bill Settlement Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-bold text-slate-400 flex-wrap justify-center">
            <span className="px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30">
              Greedy Optimization
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              0.00 Precision
            </span>
            <span className="px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/30">
              Instant PDF Export
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};