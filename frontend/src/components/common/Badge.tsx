import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'emerald' | 'amber' | 'coral' | 'indigo' | 'blue' | 'purple' | 'slate';
  size?: 'sm' | 'md';
  className?: string;
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'blue',
  size = 'md',
  className = '',
  dot = false,
}) => {
  const variantStyles = {
    emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 shadow-xs',
    amber: 'bg-amber-500/15 text-amber-300 border-amber-500/40 shadow-xs',
    coral: 'bg-rose-500/15 text-rose-300 border-rose-500/40 shadow-xs',
    indigo: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40 shadow-xs',
    blue: 'bg-blue-500/15 text-blue-300 border-blue-500/40 shadow-xs',
    purple: 'bg-purple-500/15 text-purple-300 border-purple-500/40 shadow-xs',
    slate: 'bg-slate-800 text-slate-300 border-slate-700 shadow-xs',
  };

  const dotColors = {
    emerald: 'bg-emerald-400',
    amber: 'bg-amber-400',
    coral: 'bg-rose-400',
    indigo: 'bg-indigo-400',
    blue: 'bg-blue-400',
    purple: 'bg-purple-400',
    slate: 'bg-slate-400',
  };

  const sizeStyles = {
    sm: 'text-[11px] px-2.5 py-0.5 font-bold',
    md: 'text-xs px-3 py-1 font-bold',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border transition-all ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {dot && <span className={`w-2 h-2 rounded-full ${dotColors[variant]} animate-pulse`} />}
      {children}
    </span>
  );
};
