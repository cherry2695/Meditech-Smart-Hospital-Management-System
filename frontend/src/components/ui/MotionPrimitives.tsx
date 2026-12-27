import React from 'react';
import { motion } from 'framer-motion';

export const FadeInCard: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
}> = ({ children, delay = 0, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay, ease: 'easeOut' }}
    className={`bg-white rounded-2xl border border-slate-100 shadow-card ${className}`}
  >
    {children}
  </motion.div>
);

export const StatCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  accent?: 'blue' | 'teal' | 'indigo' | 'amber' | 'rose' | 'primary-solid';
  delay?: number;
}> = ({ title, value, subtitle, icon, accent = 'blue', delay = 0 }) => {
  const isSolid = accent === 'primary-solid';
  const accentStyles: Record<string, string> = {
    blue: 'bg-medical-50 text-medical-600',
    teal: 'bg-tealcare-50 text-tealcare-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    'primary-solid': 'bg-white/20 text-white',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={`rounded-2xl p-5 transition-all hover:shadow-md ${
        isSolid
          ? 'bg-gradient-to-br from-medical-500 to-medical-600 text-white shadow-lg shadow-medical-500/20'
          : 'bg-white border border-slate-100 shadow-card'
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-xs font-medium uppercase tracking-wider ${isSolid ? 'text-medical-100' : 'text-slate-500'}`}>
            {title}
          </p>
          <p className={`text-2xl font-bold mt-2 ${isSolid ? 'text-white' : 'text-slate-900'}`}>
            {value}
          </p>
          {subtitle && (
            <p className={`text-xs mt-1.5 ${isSolid ? 'text-medical-100' : 'text-slate-500'}`}>
              {subtitle}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl ${accentStyles[accent]}`}>{icon}</div>
      </div>
    </motion.div>
  );
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    CONFIRMED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    SUCCESS: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    COMPLETED: 'bg-medical-50 text-medical-700 border-medical-200',
    ISSUED: 'bg-medical-50 text-medical-700 border-medical-200',
    BOOKED: 'bg-sky-50 text-sky-700 border-sky-200',
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    RESCHEDULED: 'bg-violet-50 text-violet-700 border-violet-200',
    AMENDED: 'bg-violet-50 text-violet-700 border-violet-200',
    CANCELLED: 'bg-slate-100 text-slate-600 border-slate-200',
    REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
    FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
    REFUNDED: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
      {status}
    </span>
  );
};

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = 'h-24 w-full' }) => (
  <div className={`animate-pulse rounded-2xl bg-slate-200/70 ${className}`} />
);
