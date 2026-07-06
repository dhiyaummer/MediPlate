import React, { useState, useEffect, useCallback } from 'react';
import {
  Eye, FileText, Image as ImageIcon, Calendar, X,
  AlertTriangle, ShieldCheck, RefreshCw, ClipboardList,
} from 'lucide-react';
import { useReport } from '../../context/ReportContext';
import { reportService } from '../../services/reportService';
import ReportAnalysisDetail from './ReportAnalysisDetail';

/** Polling interval (ms) while report is pending/processing. */
const POLL_MS = 3000;

const ReportPreviewModal = ({ report, localUrl, onClose }) => {
  if (!report) return null;

  const { fetchReports, updateReportStatus } = useReport();

  const extension = (report.file_name || '').split('.').pop().toLowerCase();
  const isPdf = extension === 'pdf';
  const isImage = ['png', 'jpg', 'jpeg'].includes(extension);

  // ── Component state ──────────────────────────────────────────────────────────
  const [reportStatus, setReportStatus] = useState(report.status);
  const [analysis, setAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(report.error_message || '');
  /** 'analysis' | 'document' — visible tab. Document tab only available when localUrl exists. */
  const [activeTab, setActiveTab] = useState('analysis');
  const [retryLoader, setRetryLoader] = useState(false);

  // ── Status polling ───────────────────────────────────────────────────────────
  useEffect(() => {
    let intervalId = null;

    const checkStatus = async () => {
      try {
        const data = await reportService.getReportStatus(report.report_id);

        if (data.status !== reportStatus) {
          setReportStatus(data.status);
          // Sync the parent history list as well
          updateReportStatus(
            report.report_id,
            data.status,
            data.status === 'completed' || data.status === 'failed'
              ? new Date().toISOString()
              : null
          );
        }

        if (data.error_message) setErrorMsg(data.error_message);

        if (data.status === 'completed' || data.status === 'failed') {
          clearInterval(intervalId);
          fetchReports(); // Full refresh of the list
        }
      } catch (err) {
        console.error('[ReportPreviewModal] Error polling status:', err);
      }
    };

    if (reportStatus === 'pending' || reportStatus === 'processing') {
      checkStatus(); // Immediate first check
      intervalId = setInterval(checkStatus, POLL_MS);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
    // reportStatus is intentionally in deps so the interval restarts on status change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportStatus, report.report_id]);

  // ── Fetch analysis once status is completed ──────────────────────────────────
  const fetchAnalysis = useCallback(async () => {
    if (analysisLoading || analysis) return; // avoid duplicate fetches
    setAnalysisLoading(true);
    try {
      const data = await reportService.getReportAnalysis(report.report_id);
      setAnalysis(data);
    } catch (err) {
      console.error('[ReportPreviewModal] Error fetching analysis:', err);
      setErrorMsg(err.response?.data?.detail || 'Failed to retrieve analysis report.');
    } finally {
      setAnalysisLoading(false);
    }
  }, [report.report_id, analysisLoading, analysis]);

  useEffect(() => {
    if (reportStatus === 'completed') {
      fetchAnalysis();
    }
  }, [reportStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Retry handler ────────────────────────────────────────────────────────────
  const handleRetry = async () => {
    setRetryLoader(true);
    setErrorMsg('');
    try {
      await reportService.retryReportAnalysis(report.report_id);
      setReportStatus('pending');
      updateReportStatus(report.report_id, 'pending');
      fetchReports();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to initiate retry request.');
    } finally {
      setRetryLoader(false);
    }
  };

  // ── Derived helpers ──────────────────────────────────────────────────────────
  const isCompleted = reportStatus === 'completed';
  const isPendingOrProcessing = reportStatus === 'pending' || reportStatus === 'processing';
  const isFailed = reportStatus === 'failed';
  const hasDocument = !!localUrl;

  // Status badge styling
  const statusBadgeClass = isCompleted
    ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 border border-emerald-100 dark:border-emerald-950/30'
    : isPendingOrProcessing
    ? 'bg-amber-50 dark:bg-amber-955/10 text-amber-600 dark:text-amber-500 border border-amber-100 dark:border-amber-955/20 animate-pulse'
    : 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-455 border border-rose-100 dark:border-rose-950';

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05060d]/65 backdrop-blur-md animate-fade-in overflow-y-auto"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label={`Report preview: ${report.file_name}`}
    >
      <div className="glass-panel w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200/50 dark:border-slate-805/70 my-8">

        {/* ── Header ─────────────────────────────────────────────────────────── */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center bg-gradient-to-r from-rose-50/50 to-transparent dark:from-rose-950/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-rose-50 dark:bg-rose-950/30 p-2 rounded-xl text-rose-500 flex-shrink-0">
              {isPdf ? <FileText className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <h3
                className="font-extrabold text-slate-850 dark:text-slate-100 text-lg leading-tight truncate max-w-[200px] sm:max-w-xl"
                title={report.file_name}
              >
                {report.file_name}
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-400 font-medium">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(report.uploaded_at).toLocaleDateString([], { dateStyle: 'medium' })}
                </span>
                <span>•</span>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusBadgeClass}`}>
                  {reportStatus}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-455 dark:text-slate-400 transition-all focus:outline-none flex-shrink-0 ml-2"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Tab Controls — shown whenever report is completed ──────────────── */}
        {isCompleted && (
          <div className="flex bg-slate-50 dark:bg-slate-905 border-b border-slate-100 dark:border-slate-850 px-6 py-2 gap-1">
            <button
              id="tab-analysis"
              onClick={() => setActiveTab('analysis')}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                activeTab === 'analysis'
                  ? 'bg-rose-50 dark:bg-rose-950/35 text-rose-600 dark:text-rose-455'
                  : 'text-slate-450 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <ClipboardList className="w-3.5 h-3.5" />
                AI Medical Analysis
              </span>
            </button>

            {/* Document tab only available if we have a local preview URL */}
            {hasDocument && (
              <button
                id="tab-document"
                onClick={() => setActiveTab('document')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeTab === 'document'
                    ? 'bg-rose-50 dark:bg-rose-950/35 text-rose-600 dark:text-rose-455'
                    : 'text-slate-450 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" />
                  Original Document
                </span>
              </button>
            )}
          </div>
        )}

        {/* ── Content ────────────────────────────────────────────────────────── */}
        <div className="p-6 overflow-y-auto max-h-[560px] min-h-[400px] flex flex-col justify-start">

          {/* 1. Pending / Processing Loader */}
          {isPendingOrProcessing && (
            <div className="my-auto text-center space-y-5 py-12">
              <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                <span className="absolute inset-0 rounded-full border-4 border-rose-500/10 border-t-rose-600 animate-spin" />
                <FileText className="w-6 h-6 text-rose-500 animate-pulse" />
              </div>
              <div>
                <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
                  Analyzing Laboratory Metrics...
                </h4>
                <p className="text-xs text-slate-400 font-semibold mt-1.5">
                  Parsing medical transcript data in the background. Auto-refreshing every {POLL_MS / 1000}s.
                </p>
              </div>

              {/* Animated progress indicator dots */}
              <div className="flex items-center justify-center gap-2 mt-2">
                {['bg-rose-600', 'bg-rose-400', 'bg-rose-300'].map((cls, i) => (
                  <span
                    key={i}
                    className={`w-2 h-2 rounded-full ${cls} animate-bounce`}
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* 2. Failed State */}
          {isFailed && (
            <div className="my-auto text-center max-w-md mx-auto space-y-4 py-10">
              <div className="w-14 h-14 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-950 text-rose-500 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <div>
                <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
                  Analysis Pipeline Failed
                </h4>
                <p className="text-xs text-slate-550 dark:text-slate-400 font-semibold mt-1 leading-relaxed">
                  We encountered an error while parsing this medical report.
                </p>
                {errorMsg && (
                  <div className="mt-3 p-3 bg-rose-50/50 dark:bg-rose-955/5 border border-rose-100/40 dark:border-rose-950/30 rounded-xl text-left">
                    <p className="text-[10px] text-rose-600 dark:text-rose-455 font-mono break-all font-semibold leading-normal">
                      [Error]: {errorMsg}
                    </p>
                  </div>
                )}
              </div>
              <button
                onClick={handleRetry}
                disabled={retryLoader}
                className="w-full sm:w-auto px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-extrabold shadow-md transition-colors inline-flex items-center justify-center gap-2 focus:outline-none disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${retryLoader ? 'animate-spin' : ''}`} />
                {retryLoader ? 'Scheduling Retry...' : 'Retry Processing'}
              </button>
            </div>
          )}

          {/* 3. Completed — AI Analysis tab */}
          {isCompleted && activeTab === 'analysis' && (
            <div className="animate-fade-in">
              {/* Historical record badge when no local file preview */}
              {!hasDocument && (
                <div className="flex items-center gap-2 mb-4 p-3 bg-slate-50 dark:bg-slate-900/30 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span className="text-[10px] text-slate-450 dark:text-slate-400 font-bold uppercase tracking-wider">
                    Historical Database Record — Original file not available in this session
                  </span>
                </div>
              )}

              {analysisLoading ? (
                <div className="my-auto text-center py-12">
                  <span className="inline-block w-8 h-8 rounded-full border-4 border-rose-600 border-t-transparent animate-spin mb-3" />
                  <p className="text-xs text-slate-450 font-bold">Assembling Diagnostic Interface...</p>
                </div>
              ) : (
                <ReportAnalysisDetail analysis={analysis} />
              )}
            </div>
          )}

          {/* 4. Completed — Original Document tab (only if localUrl exists) */}
          {isCompleted && activeTab === 'document' && hasDocument && (
            <div className="w-full flex justify-center items-center py-2 animate-fade-in">
              {isPdf ? (
                <iframe
                  src={localUrl}
                  title="PDF Original Document"
                  className="w-full h-[480px] rounded-2xl border border-slate-205/50 dark:border-slate-805 shadow-inner"
                  sandbox="allow-scripts allow-forms allow-same-origin"
                />
              ) : isImage ? (
                <img
                  src={localUrl}
                  alt={report.file_name}
                  className="max-w-full max-h-[480px] object-contain rounded-2xl shadow-lg border border-slate-205/50 dark:border-slate-805"
                />
              ) : (
                <div className="text-center p-8 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
                  <p className="text-slate-650 dark:text-slate-350 text-sm font-semibold">
                    Unsupported file preview format
                  </p>
                </div>
              )}
            </div>
          )}

        </div>

        {/* ── Footer ─────────────────────────────────────────────────────────── */}
        <div className="p-6 border-t border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-905/5 flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-all focus:outline-none"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportPreviewModal;
