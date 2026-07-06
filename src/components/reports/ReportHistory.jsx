import React, { useEffect, useState } from 'react';
import { useReport } from '../../context/ReportContext';
import ReportCard from './ReportCard';
import EmptyState from './EmptyState';
import ReportPreviewModal from './ReportPreviewModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';

const ReportHistory = () => {
  const {
    reports,
    loading,
    error,
    selectedReport,
    localPreviews,
    setSelectedReport,
    fetchReports,
    deleteReportFile,
  } = useReport();

  const [page, setPage] = useState(1);
  const [reportToDelete, setReportToDelete] = useState(null);
  const pageSize = 6;

  // On page change or mount, fetch
  useEffect(() => {
    fetchReports(page, pageSize);
  }, [page, fetchReports]);

  const handleNextPage = () => {
    setPage((prev) => prev + 1);
  };

  const handlePrevPage = () => {
    setPage((prev) => Math.max(1, prev - 1));
  };

  const handleDeleteConfirm = async (reportId) => {
    await deleteReportFile(reportId);
    setReportToDelete(null);
    // Refresh history
    fetchReports(page, pageSize);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg">
            Upload History
          </h3>
          <p className="text-xs text-slate-400 font-semibold mt-0.5">
            Manage and view parsed scientific files.
          </p>
        </div>

        {/* Simplistic state check indicator */}
        {!loading && reports.length > 0 && (
          <span className="text-[10px] text-slate-450 dark:text-slate-500 font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800 px-3.5 py-1.5 rounded-full">
            Page {page}
          </span>
        )}
      </div>

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-950 text-rose-600 dark:text-rose-455 rounded-2xl text-xs font-semibold">
          Error retrieving reports: {error}
        </div>
      )}

      {loading ? (
        // Skeleton loader grid
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-10">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="glass-panel p-6 rounded-3xl space-y-4">
              <div className="flex gap-4">
                <div className="w-12 h-12 skeleton-shimmer rounded-2xl flex-shrink-0" />
                <div className="space-y-2 flex-1 min-w-0 pr-8">
                  <div className="h-5 skeleton-shimmer rounded w-4/5" />
                  <div className="h-3.5 skeleton-shimmer rounded w-1/3" />
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                <div className="h-4 skeleton-shimmer rounded w-1/2" />
                <div className="flex gap-2">
                  <div className="h-9 skeleton-shimmer rounded-xl flex-1" />
                  <div className="h-9 skeleton-shimmer rounded-xl w-10" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {/* Reports grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-6">
            {reports.map((report) => (
              <ReportCard
                key={report.report_id}
                report={report}
                onPreview={() => setSelectedReport(report)}
                onDelete={() => setReportToDelete(report)}
              />
            ))}
          </div>

          {/* Simple Pagination Controls */}
          <div className="flex justify-center items-center gap-3.5 pt-4">
            <button
              onClick={handlePrevPage}
              disabled={page === 1}
              className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-205 dark:border-slate-800 text-slate-550 dark:text-slate-400 hover:bg-slate-55 dark:hover:bg-slate-800/50 disabled:opacity-40 transition-colors focus:outline-none"
            >
              Previous
            </button>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
              Page {page}
            </span>
            <button
              onClick={handleNextPage}
              disabled={reports.length < pageSize} // disable next page if current list length is less than page limit
              className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-205 dark:border-slate-800 text-slate-555 dark:text-slate-400 hover:bg-slate-55 dark:hover:bg-slate-800/50 disabled:opacity-40 transition-colors focus:outline-none"
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* Modals layout triggers */}
      {selectedReport && (
        <ReportPreviewModal
          report={selectedReport}
          localUrl={localPreviews[selectedReport.report_id]}
          onClose={() => setSelectedReport(null)}
        />
      )}

      {reportToDelete && (
        <DeleteConfirmationModal
          report={reportToDelete}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setReportToDelete(null)}
        />
      )}
    </div>
  );
};

export default ReportHistory;
