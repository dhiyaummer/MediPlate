import React from 'react';
import { UploadCloud, CheckCircle } from 'lucide-react';

const UploadProgress = ({ progress = 0, fileName = '', status = 'uploading' }) => {
  return (
    <div className="glass-panel p-5 rounded-3xl border border-rose-500/10 dark:border-rose-950/20 max-w-xl mx-auto shadow-inner bg-gradient-to-r from-rose-50/10 to-transparent dark:from-rose-950/5">
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="bg-rose-50 dark:bg-rose-950/30 p-2 rounded-xl text-rose-500 flex-shrink-0 animate-pulse">
            <UploadCloud className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-rose-500 dark:text-rose-455 font-bold uppercase tracking-wider block">
              {status === 'success' ? 'Upload complete' : 'Uploading report'}
            </span>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate max-w-[280px] sm:max-w-[340px]">
              {fileName}
            </p>
          </div>
        </div>
        <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 bg-slate-105 dark:bg-slate-800 px-2 py-0.5 rounded-md">
          {progress}%
        </span>
      </div>

      <div className="space-y-1.5">
        {/* Progress tracks */}
        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-rose-600 transition-all duration-300 ease-out rounded-full shadow-md"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium">
          <span>Processing byte packets</span>
          {status === 'success' ? (
            <span className="flex items-center gap-0.5 text-emerald-600 dark:text-emerald-450 font-bold">
              <CheckCircle className="w-3 h-3" /> Ready
            </span>
          ) : (
            <span>Please wait...</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadProgress;
