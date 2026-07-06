import React from 'react';
import {
  FileText, Image as ImageIcon, Eye, Trash2,
  Calendar, CheckCircle2, Clock, XCircle, Loader2,
} from 'lucide-react';

/**
 * Status badge config: maps report status → display label, icon, and CSS classes.
 */
const STATUS_CONFIG = {
  completed: {
    label: 'Completed',
    Icon: CheckCircle2,
    badge:
      'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 border-emerald-100 dark:border-emerald-950',
    dot: 'bg-emerald-500',
  },
  processing: {
    label: 'Processing',
    Icon: Loader2,
    badge:
      'bg-amber-50 dark:bg-amber-955/15 text-amber-600 dark:text-amber-500 border-amber-100 dark:border-amber-955/20',
    dot: 'bg-amber-500',
    spin: true,
  },
  pending: {
    label: 'Pending',
    Icon: Clock,
    badge:
      'bg-amber-50 dark:bg-amber-955/15 text-amber-600 dark:text-amber-500 border-amber-100 dark:border-amber-955/20',
    dot: 'bg-amber-400',
  },
  failed: {
    label: 'Failed',
    Icon: XCircle,
    badge:
      'bg-rose-50 dark:bg-rose-950/25 text-rose-600 dark:text-rose-455 border-rose-100 dark:border-rose-955/40',
    dot: 'bg-rose-600',
  },
};

const getStatusConfig = (status) =>
  STATUS_CONFIG[status] || {
    label: status,
    Icon: Clock,
    badge:
      'bg-slate-100 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800',
    dot: 'bg-slate-400',
  };

const ReportCard = ({ report, onPreview, onDelete }) => {
  const extension = (report.file_name || '').split('.').pop().toLowerCase();
  const isPdf = extension === 'pdf';
  const reportTypeLabel = isPdf
    ? 'PDF Document'
    : ['png', 'jpg', 'jpeg'].includes(extension)
    ? 'Image File'
    : 'Document';

  const formattedDate = new Date(report.uploaded_at).toLocaleDateString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const formattedTime = new Date(report.uploaded_at).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const statusCfg = getStatusConfig(report.status);
  const isPendingOrProcessing =
    report.status === 'pending' || report.status === 'processing';

  return (
    <div className="glass-panel p-5 rounded-3xl flex flex-col justify-between space-y-4 glass-panel-hover border border-slate-200/40 dark:border-slate-800/40 shadow-inner transition-all duration-200">
      {/* ── Top Row: Icon + Name + Status ──────────────────────────────────── */}
      <div className="flex justify-between items-start gap-3">
        <div className="flex gap-3 min-w-0">
          {/* File type icon */}
          <div className="bg-rose-50 dark:bg-rose-955/20 text-rose-600 dark:text-rose-455 p-3 rounded-2xl border border-rose-100 dark:border-rose-950 flex-shrink-0 flex items-center justify-center">
            {isPdf ? (
              <FileText className="w-5 h-5" />
            ) : (
              <ImageIcon className="w-5 h-5" />
            )}
          </div>

          <div className="min-w-0">
            {/* Clickable file name */}
            <h4
              onClick={onPreview}
              className="font-bold text-slate-850 dark:text-slate-100 text-sm sm:text-base leading-snug hover:text-rose-600 dark:hover:text-rose-455 transition-colors cursor-pointer truncate max-w-[180px] sm:max-w-[220px]"
              title={report.file_name}
            >
              {report.file_name}
            </h4>
            <span className="text-[10px] text-slate-400 capitalize font-bold block mt-1 tracking-wide">
              {reportTypeLabel}
            </span>
          </div>
        </div>

        {/* ── Status badge ─────────────────────────────────────────────── */}
        <span
          className={`
            inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest
            px-2.5 py-1 rounded-lg flex-shrink-0 border
            ${statusCfg.badge}
          `}
        >
          {/* Animated dot */}
          <span
            className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusCfg.dot} ${
              isPendingOrProcessing ? 'animate-pulse' : ''
            }`}
          />
          {statusCfg.label}
        </span>
      </div>

      {/* ── Processing shimmer bar for pending/processing reports ──────────── */}
      {isPendingOrProcessing && (
        <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden -mt-1">
          <div className="h-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 rounded-full animate-pulse shimmer-bar" />
        </div>
      )}

      {/* ── Metadata + Actions ──────────────────────────────────────────────── */}
      <div className="flex flex-col gap-2.5 pt-3.5 border-t border-slate-100 dark:border-slate-805/50">
        {/* Date + time */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {formattedDate}
          </span>
          <span className="text-slate-350 dark:text-slate-500">{formattedTime}</span>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          <button
            id={`preview-report-${report.report_id}`}
            onClick={onPreview}
            className="flex-1 py-2 px-3 rounded-xl border border-rose-200 dark:border-rose-950/50 text-rose-600 dark:text-rose-455 hover:bg-rose-50 dark:hover:bg-rose-950/20 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 focus:outline-none"
          >
            <Eye className="w-3.5 h-3.5" />
            {isPendingOrProcessing ? 'Track' : 'Preview'}
          </button>

          <button
            id={`delete-report-${report.report_id}`}
            onClick={onDelete}
            className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-455 dark:text-slate-500 hover:text-rose-650 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:border-rose-250 dark:hover:border-rose-950/45 font-bold text-xs transition-all flex items-center justify-center focus:outline-none"
            aria-label={`Delete ${report.file_name}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportCard;
