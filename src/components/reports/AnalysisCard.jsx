import React from 'react';

const AnalysisCard = ({ title, children, icon: Icon, className = "" }) => {
  return (
    <div className={`glass-panel p-5 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-inner flex flex-col justify-between h-full bg-white/30 dark:bg-[#121824]/20 ${className}`}>
      <div>
        <div className="flex items-center gap-2.5 mb-4 bg-slate-100/50 dark:bg-slate-900/30 w-fit px-3.5 py-1.5 rounded-2xl border border-slate-200/30 dark:border-slate-800/30">
          {Icon && <Icon className="w-4 h-4 text-rose-600 dark:text-rose-455" />}
          <h4 className="font-extrabold text-[10px] sm:text-xs uppercase tracking-widest text-slate-700 dark:text-slate-200">
            {title}
          </h4>
        </div>
        <div className="text-slate-655 dark:text-slate-300 text-xs sm:text-sm font-medium leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AnalysisCard;
