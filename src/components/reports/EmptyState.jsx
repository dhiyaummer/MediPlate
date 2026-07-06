import React from 'react';
import { FileText } from 'lucide-react';

const EmptyState = ({ message = "No medical reports uploaded yet", subtitle = "Upload laboratory papers or nutrition files to start your analysis." }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center border-2 border-dashed border-slate-205 dark:border-slate-800 rounded-3xl backdrop-blur-sm bg-white/30 dark:bg-[#121824]/20">
      <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-500 dark:text-rose-455 flex items-center justify-center mb-4 border border-rose-100 dark:border-rose-950/40 shadow-inner">
        <FileText className="w-8 h-8" />
      </div>
      <h3 className="font-extrabold text-slate-850 dark:text-slate-100 text-lg leading-tight mb-2">
        {message}
      </h3>
      <p className="text-xs text-slate-450 dark:text-slate-500 max-w-sm font-medium">
        {subtitle}
      </p>
    </div>
  );
};

export default EmptyState;
