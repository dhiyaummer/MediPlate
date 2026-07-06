import React from 'react';
import ReportUploader from '../components/reports/ReportUploader';
import ReportHistory from '../components/reports/ReportHistory';
import { FileText, ShieldAlert } from 'lucide-react';

const MedicalReports = () => {
  return (
    <div className="space-y-8 max-w-7xl mx-auto px-1">
      {/* Title Header Section */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-rose-50/20 to-transparent dark:from-rose-955/5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-455">
              <FileText className="w-5 h-5 flex-shrink-0" />
            </span>
            <h3 className="font-extrabold text-slate-850 dark:text-slate-100 text-lg sm:text-xl tracking-tight">
              Medical Reports Analysis
            </h3>
          </div>
          <p className="text-xs text-slate-400 font-semibold pl-8">
            Upload clinical laboratory profiles to automatically align your plate portions and caution safety filters.
          </p>
        </div>
      </div>

      {/* Main Grid: Upload and History sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start pb-12">
        {/* Upload Column (takes 1 span on lg screens) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-3xl space-y-4">
            <div>
              <h4 className="font-extrabold text-slate-805 dark:text-slate-150 text-sm sm:text-base">
                Upload New Report
              </h4>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                Support PDF transcripts and blood work images.
              </p>
            </div>
            
            <ReportUploader />
          </div>

          {/* Privacy/Safety advisory block */}
          <div className="glass-panel p-5 rounded-3xl border border-rose-500/10 dark:border-rose-950/20 bg-rose-50/5 dark:bg-rose-955/5">
            <div className="flex gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-550 flex-shrink-0 mt-0.5" />
              <div className="space-y-1 text-slate-655 dark:text-slate-400">
                <h5 className="font-bold text-xs text-slate-800 dark:text-slate-200">HIPAA & Privacy Guard</h5>
                <p className="text-[10px] leading-relaxed font-medium">
                  Report transfers are secured via SSL encapsulation. Personal clinical identifiers are automatically redacted by the parser before database records commit.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* History Column (takes 2 spans on lg screens) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl min-h-[450px]">
          <ReportHistory />
        </div>
      </div>
    </div>
  );
};

export default MedicalReports;
