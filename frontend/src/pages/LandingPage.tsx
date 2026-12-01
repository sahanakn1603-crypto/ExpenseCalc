import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Split,
  CreditCard,
  Users,
  PieChart,
  Bot,
  CheckCircle2,
  HeartHandshake,
  Check,
} from 'lucide-react';
import { formatMoney, roundToTwo } from '../utils/money';
import { RelatableImage } from '../components/common/RelatableImage';

const ScrollReveal: React.FC<{ className?: string; children: React.ReactNode; id?: string }> = ({ className = '', children, id }) => {
  const revealRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = revealRef.current;
    if (!element || visible) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <section
      id={id}
      ref={revealRef}
      className={`${className} transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
    >
      {children}
    </section>
  );
};

export const LandingPage: React.FC = () => {
  const demoSectionRef = useRef<HTMLElement | null>(null);
  const [demoVisible, setDemoVisible] = useState(false);

  useEffect(() => {
    const section = demoSectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.18) {
        setDemoVisible(true);
      } else if (!entry.isIntersecting) {
        // Reset once the section is fully off screen, so the cards animate in again
        setDemoVisible(false);
      }
    }, { threshold: [0, 0.18] });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Replay the card animation when a demo link is clicked
  const replayTimerRef = useRef<number | undefined>(undefined);
  const replayDemo = () => {
    window.clearTimeout(replayTimerRef.current);
    setDemoVisible(false);
    replayTimerRef.current = window.setTimeout(() => setDemoVisible(true), 500);
  };

  useEffect(() => () => window.clearTimeout(replayTimerRef.current), []);

  // Interactive Live Splitting Calculator Demo
  const [calcTotal, setCalcTotal] = useState<number>(4000);
  const [calcPeople, setCalcPeople] = useState<number>(4);
  const [calcSplitType, setCalcSplitType] = useState<'EQUAL' | 'PERCENTAGE'>('EQUAL');

  const perPersonEqual = roundToTwo(calcTotal / Math.max(calcPeople, 1));

  const demoParticipants = [
    { name: 'Carol', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80', role: 'Organized Trip' },
    { name: 'Rahul', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80', role: 'Paid Thar Fuel' },
    { name: 'Priya', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80', role: 'Paid Dinner' },
    { name: 'Amit', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80', role: 'Paid Scuba' },
    { name: 'Vikram (Guest)', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80', role: 'Guest Friend' },
    { name: 'Sneha', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80', role: 'Member' },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white selection:bg-blue-600 selection:text-white">
      {/* Top Floating Landing Navbar */}
      <nav className="border-b border-slate-800/80 bg-[#0B0F19]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[80px] py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-10 h-10 shrink-0 flex items-center justify-center" aria-label="Fairshare logo">
              <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <circle cx="17" cy="24" r="15" stroke="#60A5FA" strokeWidth="4.5" />
                <circle cx="31" cy="24" r="15" stroke="#34D399" strokeWidth="4.5" />
              </svg>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-black text-xl leading-none tracking-tight text-white flex items-center gap-1.5">
                Fairshare
                <span className="inline-flex items-center justify-center shrink-0 w-9 h-4 leading-none text-[10px] font-extrabold rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 uppercase tracking-wider">
                  AI
                </span>
              </span>
              <span className="text-[11px] font-medium text-slate-400 hidden lg:inline">
                Smart Bill Settlement & Expense Engine
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-5 lg:gap-8 whitespace-nowrap text-sm font-semibold text-slate-300">
            <a href="#demo" onClick={replayDemo} className="hover:text-blue-400 transition-colors">
              Interactive Demo
            </a>
            <a href="#how-it-works" className="hover:text-blue-400 transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-blue-400 transition-colors">
              Features
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/signin"
              className="inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap px-3 sm:px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-black transition-all shadow-lg shadow-blue-600/30 hover:scale-105"
            >
              Launch Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section: Sleek Obsidian Glow & Relatable Imagery */}
      <ScrollReveal className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28 hero-glow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-bold mb-6 shadow-sm">
                <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
                <span>Next-Gen Group Financial Settlement Engine</span>
              </div>

              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight text-white leading-[1.12]">
                Split group bills{' '}
                <span className="text-gradient-vibrant">
                  with total clarity.
                </span>
                <br />
                Powered by smart AI.
              </h1>

              <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-xl font-normal leading-relaxed">
                No more confusing spreadsheets or awkward reminders after trips. Manage roommates, vacations,
                and dinners with <strong>mathematically optimal greedy settlement paths</strong>, guest participants, and conversational AI answers.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Link
                  to="/signin"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-600 text-white font-black text-sm sm:text-base shadow-xl shadow-blue-600/40 hover:scale-105 transition-all text-center"
                >
                  Explore Dashboard (Preloaded Data)
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <a
                  href="#demo" onClick={replayDemo}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#131B2E] hover:bg-[#1A253F] text-slate-200 font-bold text-sm border border-slate-700 transition-colors shadow-sm text-center"
                >
                  Try Split Calculator Live
                </a>
              </div>

              {/* Checklist badges */}
              <div className="mt-10 grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 text-xs sm:text-sm font-bold text-slate-200">
                <div className="flex items-center gap-2.5 bg-[#131B2E]/70 p-3.5 rounded-xl border border-slate-700/60 shadow-xs hover:border-emerald-400/50 transition-colors">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Greedy Minimum Settlements</span>
                </div>
                <div className="flex items-center gap-2.5 bg-[#131B2E]/70 p-3.5 rounded-xl border border-slate-700/60 shadow-xs hover:border-emerald-400/50 transition-colors">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Full Guest Participant Support</span>
                </div>
                <div className="flex items-center gap-2.5 bg-[#131B2E]/70 p-3.5 rounded-xl border border-slate-700/60 shadow-xs hover:border-emerald-400/50 transition-colors">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Natural Language AI Assistant</span>
                </div>
                <div className="flex items-center gap-2.5 bg-[#131B2E]/70 p-3.5 rounded-xl border border-slate-700/60 shadow-xs hover:border-emerald-400/50 transition-colors">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Zero Floating-Point Error</span>
                </div>
              </div>
            </div>

            {/* Right Relatable Hero Visuals */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-blue-950/60 border border-slate-700 ring-1 ring-white/10 bg-[#131B2E]">
                <RelatableImage
                  src="https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800&auto=format&fit=crop&q=80"
                  alt="Friends sharing a restaurant meal and splitting expenses happily"
                  type="dinner"
                  className="w-full h-80 sm:h-96 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] via-transparent to-transparent flex items-end p-6">
                  <div>
                    <span className="text-xs uppercase font-black tracking-wider px-2.5 py-1 rounded-md bg-emerald-500 text-slate-950 inline-block mb-1 shadow-sm">
                      Settled Instantly ✓
                    </span>
                    <h3 className="text-xl font-black text-white">Goa Trip & Friday Dinners</h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Everyone paid their fair share in seconds. No awkward reminders.
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating Live Settlement Preview Pill */}
              <div className="relative mt-4 mx-auto w-fit sm:absolute sm:mt-0 sm:mx-0 sm:-bottom-10 sm:-left-4 bg-[#131B2E]/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-slate-700 flex items-center gap-3.5 max-w-xs animate-in zoom-in-95 duration-500">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 font-black border border-emerald-500/30">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-black text-white">
                    Rahul paid Carol ₹500
                  </div>
                  <div className="text-[11px] font-bold text-emerald-400 flex items-center gap-1 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                    Confirmed via UPI GPay
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Interactive Settlement Walkthrough Section */}
      <section id="demo" ref={demoSectionRef} className="scroll-mt-20 py-20 bg-[#0E1525] border-y border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center mb-12 transition-all duration-700 ease-out ${demoVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 text-xs font-black uppercase tracking-wider mb-3">
              Settlement Walkthrough
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              See how a group settles up
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl mx-auto font-medium leading-relaxed">
              Follow a sample dinner bill from the expenses people paid to the few payments needed to settle everyone’s balance.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sample expenses */}
            <div className={`bg-[#131B2E] border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-xl transition-all duration-700 ease-out ${demoVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95'}`} style={{ transitionDelay: demoVisible ? '150ms' : '0ms' }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Dinner with friends</h3>
                  <p className="text-xs text-slate-400">4 people · Sample group expenses</p>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { name: 'Carol', detail: 'Paid for dinner', amount: 2400, color: 'bg-violet-500/15 text-violet-300' },
                  { name: 'Rahul', detail: 'Paid for groceries', amount: 1200, color: 'bg-blue-500/15 text-blue-300' },
                  { name: 'Priya', detail: 'Paid for snacks', amount: 600, color: 'bg-pink-500/15 text-pink-300' },
                  { name: 'Amit', detail: 'Did not pay yet', amount: 0, color: 'bg-amber-500/15 text-amber-300' },
                ].map((person) => (
                  <div key={person.name} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-800/70 border border-slate-700/80 p-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black ${person.color}`}>
                        {person.name.slice(0, 1)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{person.name}</p>
                        <p className="text-xs text-slate-400">{person.detail}</p>
                      </div>
                    </div>
                    <p className="text-sm font-black text-white font-mono">{formatMoney(person.amount)}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between rounded-2xl bg-blue-500/10 border border-blue-500/20 px-4 py-3">
                <span className="text-xs font-bold text-slate-300">Total group expense</span>
                <span className="text-lg font-black text-blue-400 font-mono">₹4,200.00</span>
              </div>
            </div>

            {/* Settlement explanation */}
            <div className={`bg-[#0B0F19] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl transition-all duration-700 ease-out ${demoVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95'}`} style={{ transitionDelay: demoVisible ? '350ms' : '0ms' }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Settlement plan</h3>
                  <p className="text-xs text-slate-400">Each person’s fair share is ₹1,050</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">Amit <span className="text-slate-400 font-medium">pays</span> Carol</p>
                      <p className="text-xs text-slate-400 mt-1">Amit settles his balance</p>
                    </div>
                    <span className="text-base font-black text-emerald-400 font-mono">₹1,050</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">Priya <span className="text-slate-400 font-medium">pays</span> Carol</p>
                      <p className="text-xs text-slate-400 mt-1">Part of Priya’s balance</p>
                    </div>
                    <span className="text-base font-black text-emerald-400 font-mono">₹300</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">Priya <span className="text-slate-400 font-medium">pays</span> Rahul</p>
                      <p className="text-xs text-slate-400 mt-1">The remaining balance</p>
                    </div>
                    <span className="text-base font-black text-emerald-400 font-mono">₹150</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-800 pt-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-black text-white">Everyone is settled</p>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Fairshare calculates who owes whom and presents a clear settlement plan, so the group doesn’t have to work out every repayment manually.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-slate-500 mt-6">
            Example figures for demonstration only. Settlement amounts are calculated from the sample expenses shown.
          </p>
        </div>
      </section>

      {/* Relatable 3-Step "How It Works" Section with RelatableImage Component */}
      <ScrollReveal id="how-it-works" className="scroll-mt-20 py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-black uppercase tracking-widest text-blue-400 mb-2 block">
            Simple 3-Step Flow
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white">
            How Fairshare Works in the Real World
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {/* Step 1 */}
          <div className="bg-[#131B2E] rounded-3xl border border-slate-700/80 overflow-hidden shadow-xl hover:border-blue-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300">
            <div className="h-48 overflow-hidden relative">
              <RelatableImage
                src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&auto=format&fit=crop&q=80"
                alt="Roommates sharing home"
                type="roommates"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center ring-4 ring-white/20 shadow-lg">
                1
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-lg font-black text-white mb-2">
                Create Circles & Add Guests
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Create groups for Goa vacations, roommates, or dinner parties. Invite registered members or add
                friends as <strong>Guest participants</strong> without forcing them to create accounts!
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-[#131B2E] rounded-3xl border border-slate-700/80 overflow-hidden shadow-xl hover:border-indigo-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300">
            <div className="h-48 overflow-hidden relative">
              <RelatableImage
                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80"
                alt="Friends dining and paying bill"
                type="dinner"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-indigo-600 text-white font-black text-sm flex items-center justify-center ring-4 ring-white/20 shadow-lg">
                2
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-lg font-black text-white mb-2">
                Record & Split Multiple Ways
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Anyone in the group can record an expense. Choose between equal splits, exact custom amounts,
                or percentages. Payer and participants are separate concepts.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-[#131B2E] rounded-3xl border border-slate-700/80 overflow-hidden shadow-xl hover:border-emerald-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300">
            <div className="h-48 overflow-hidden relative">
              <RelatableImage
                src="https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=600&auto=format&fit=crop&q=80"
                alt="Friends celebrating being settled"
                type="beach"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-emerald-600 text-white font-black text-sm flex items-center justify-center ring-4 ring-white/20 shadow-lg">
                3
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-lg font-black text-white mb-2">
                Optimal Greedy Settlement
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Our greedy algorithm minimizes transactions. Payers report UPI payments; receivers confirm with
                one click (and celebratory confetti!). All balances clear automatically.
              </p>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Feature Showcase Grid */}
      <ScrollReveal id="features" className="scroll-mt-20 py-20 bg-[#0E1525] border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-black uppercase tracking-widest text-blue-400 mb-2 block">
              Feature Rich & Reliable
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              Complete Fintech Architecture
            </h2>
          </div>

          <div className="flex flex-col md:flex-row md:items-center md:justify-center gap-4 md:gap-0 max-w-6xl mx-auto px-2 md:px-0">
            {/* Queue-style cards: compact by default, details reveal on hover/focus */}
            <div className="group relative z-0 flex-1 min-w-0 p-5 rounded-2xl bg-[#131B2E] border border-slate-700/80 shadow-md transition-all duration-300 ease-out md:-mr-3 md:rotate-[-3deg] hover:rotate-0 hover:-translate-y-5 hover:scale-105 hover:z-20 hover:border-emerald-400/60 hover:shadow-2xl hover:shadow-emerald-500/10 focus-within:z-20 focus-within:-translate-y-5 focus-within:scale-105">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 font-black border border-emerald-500/30"><Users className="w-6 h-6" /></div>
              <h3 className="text-base font-black text-white mb-2">Guest Participant Identities</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium md:max-h-0 md:opacity-0 md:overflow-hidden md:group-hover:max-h-40 md:group-hover:opacity-100 md:group-focus-within:max-h-40 md:group-focus-within:opacity-100 transition-all duration-300">Add friends with their phone number or name. Guests participate in all balances, settlements, and reports, and can claim their ledger later!</p>
            </div>

            <div className="group relative z-0 flex-1 min-w-0 p-5 rounded-2xl bg-[#131B2E] border border-slate-700/80 shadow-md transition-all duration-300 ease-out md:-mr-3 md:rotate-[2deg] hover:rotate-0 hover:-translate-y-5 hover:scale-105 hover:z-20 hover:border-purple-400/60 hover:shadow-2xl hover:shadow-purple-500/10 focus-within:z-20 focus-within:-translate-y-5 focus-within:scale-105">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-4 font-black border border-purple-500/30"><Bot className="w-6 h-6" /></div>
              <h3 className="text-base font-black text-white mb-2">AI Financial Assistant</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium md:max-h-0 md:opacity-0 md:overflow-hidden md:group-hover:max-h-40 md:group-hover:opacity-100 md:group-focus-within:max-h-40 md:group-focus-within:opacity-100 transition-all duration-300">Ask questions conversationally: “Who owes me money?”, “How much did we spend on food?”, or “What payments are pending?”</p>
            </div>

            <div className="group relative z-0 flex-1 min-w-0 p-5 rounded-2xl bg-[#131B2E] border border-slate-700/80 shadow-md transition-all duration-300 ease-out md:-mr-3 md:rotate-[-1deg] hover:rotate-0 hover:-translate-y-5 hover:scale-105 hover:z-20 hover:border-amber-400/60 hover:shadow-2xl hover:shadow-amber-500/10 focus-within:z-20 focus-within:-translate-y-5 focus-within:scale-105">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-4 font-black border border-amber-500/30"><CreditCard className="w-6 h-6" /></div>
              <h3 className="text-base font-black text-white mb-2">Payment Reporting & Confirmations</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium md:max-h-0 md:opacity-0 md:overflow-hidden md:group-hover:max-h-40 md:group-hover:opacity-100 md:group-focus-within:max-h-40 md:group-focus-within:opacity-100 transition-all duration-300">Payers report payments with UTR/receipt reference. Receivers verify and confirm, ensuring only confirmed transactions affect net balances.</p>
            </div>

            <div className="group relative z-0 flex-1 min-w-0 p-5 rounded-2xl bg-[#131B2E] border border-slate-700/80 shadow-md transition-all duration-300 ease-out md:-mr-3 md:rotate-[3deg] hover:rotate-0 hover:-translate-y-5 hover:scale-105 hover:z-20 hover:border-rose-400/60 hover:shadow-2xl hover:shadow-rose-500/10 focus-within:z-20 focus-within:-translate-y-5 focus-within:scale-105">
              <div className="w-12 h-12 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center mb-4 font-black border border-rose-500/30"><Split className="w-6 h-6" /></div>
              <h3 className="text-base font-black text-white mb-2">3 Flexible Splitting Methods</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium md:max-h-0 md:opacity-0 md:overflow-hidden md:group-hover:max-h-40 md:group-hover:opacity-100 md:group-focus-within:max-h-40 md:group-focus-within:opacity-100 transition-all duration-300">Support for Equal, Exact Custom, and Percentage splits with live remainder and 100% total validation checks.</p>
            </div>

            <div className="group relative z-0 flex-1 min-w-0 p-5 rounded-2xl bg-[#131B2E] border border-slate-700/80 shadow-md transition-all duration-300 ease-out md:rotate-[-2deg] hover:rotate-0 hover:-translate-y-5 hover:scale-105 hover:z-20 hover:border-teal-400/60 hover:shadow-2xl hover:shadow-teal-500/10 focus-within:z-20 focus-within:-translate-y-5 focus-within:scale-105">
              <div className="w-12 h-12 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center mb-4 font-black border border-teal-500/30"><PieChart className="w-6 h-6" /></div>
              <h3 className="text-base font-black text-white mb-2">Direct PDF Export & Analytics</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium md:max-h-0 md:opacity-0 md:overflow-hidden md:group-hover:max-h-40 md:group-hover:opacity-100 md:group-focus-within:max-h-40 md:group-focus-within:opacity-100 transition-all duration-300">Category donut charts, member contribution comparisons, and one-click direct downloadable PDF financial statements.</p>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* CTA Section */}
      <ScrollReveal className="py-20 sm:py-24 bg-gradient-to-br from-blue-900 via-indigo-950 to-purple-950 text-white text-center border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            Ready to experience effortless group expense sharing?
          </h2>
          <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-xl mx-auto font-medium">
            Try the live web app with interactive sample groups, multi-user persona switching, and instant balance resolution.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              to="/signin"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white hover:bg-slate-100 text-slate-950 font-black text-base shadow-2xl transition-all hover:scale-105"
            >
              Enter Dashboard Now
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};