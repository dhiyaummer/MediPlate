import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import reportService from '../services/reportService';

const ReportContext = createContext(null);

/** Interval (ms) to poll the API for pending/processing reports. */
const POLL_INTERVAL_MS = 4000;

export const ReportProvider = ({ children }) => {
  const [reports, setReports] = useState([]);
  const [uploadStatus, setUploadStatus] = useState('idle'); // 'idle' | 'uploading' | 'success' | 'error'
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Track local previews for files uploaded in the current session
  const [localPreviews, setLocalPreviews] = useState({});

  // Ref to hold the polling interval so we can clear it
  const pollIntervalRef = useRef(null);

  /**
   * Fetch all medical reports uploaded by the current user.
   */
  const fetchReports = useCallback(async (page = 1, pageSize = 20) => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportService.getReportHistory(page, pageSize);
      setReports(data.reports || []);
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Failed to fetch report history';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Update a single report's status in local state without a full refetch.
   * Called by polling logic and modal to keep the list in sync.
   */
  const updateReportStatus = useCallback((reportId, newStatus, processedAt = null) => {
    setReports(prev =>
      prev.map(r =>
        r.report_id === reportId
          ? { ...r, status: newStatus, processed_at: processedAt ?? r.processed_at }
          : r
      )
    );
  }, []);

  /**
   * Background polling logic: checks status for pending/processing reports.
   * Stops automatically when all reports reach a terminal state.
   */
  const pollPendingReports = useCallback(async (currentReports) => {
    const pending = currentReports.filter(
      r => r.status === 'pending' || r.status === 'processing'
    );

    if (pending.length === 0) return;

    // Poll each pending report individually and update state
    await Promise.allSettled(
      pending.map(async (report) => {
        try {
          const data = await reportService.getReportStatus(report.report_id);
          if (data.status !== report.status) {
            updateReportStatus(
              report.report_id,
              data.status,
              data.status === 'completed' || data.status === 'failed'
                ? new Date().toISOString()
                : null
            );
          }
        } catch {
          // Silently ignore individual polling errors
        }
      })
    );
  }, [updateReportStatus]);

  /**
   * Effect: start/stop background polling based on whether any reports are pending.
   */
  useEffect(() => {
    const hasPending = reports.some(
      r => r.status === 'pending' || r.status === 'processing'
    );

    if (hasPending) {
      // Start polling if not already running
      if (!pollIntervalRef.current) {
        pollIntervalRef.current = setInterval(() => {
          setReports(current => {
            // Use functional form so we always have the latest state
            pollPendingReports(current);
            return current;
          });
        }, POLL_INTERVAL_MS);
      }
    } else {
      // Stop polling when no more pending reports
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    }

    return () => {
      // Cleanup on unmount
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, [reports, pollPendingReports]);

  /**
   * Uploads a file, updates progress, and adds it to the local history list.
   */
  const uploadReportFile = async (file) => {
    setUploadStatus('uploading');
    setUploadProgress(0);
    setError(null);

    try {
      const result = await reportService.uploadReport(file, (progress) => {
        setUploadProgress(progress);
      });

      // Maintain a local object URL for instant preview within this session
      const docUrl = URL.createObjectURL(file);
      setLocalPreviews(prev => ({
        ...prev,
        [result.report_id]: docUrl,
      }));

      // Immediately prepend the new report to local state
      const newReportEntry = {
        report_id: result.report_id,
        file_name: result.file_name,
        status: result.status || 'pending',
        uploaded_at: result.uploaded_at || new Date().toISOString(),
        processed_at: result.processed_at || null,
        mime_type: file.type,
      };

      setReports(prev => [newReportEntry, ...prev]);
      setUploadStatus('success');

      // Reset status message after a short delay
      setTimeout(() => {
        setUploadStatus('idle');
      }, 3000);

      return result;
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'File upload failed.';
      setError(msg);
      setUploadStatus('error');
      throw err;
    }
  };

  /**
   * Deletes a report locally (simulated) and removes it from state.
   */
  const deleteReportFile = async (reportId) => {
    try {
      await reportService.deleteReport(reportId);

      // Remove from state list
      setReports(prev => prev.filter(r => r.report_id !== reportId));

      // Revoke and clear local preview URL if it exists
      if (localPreviews[reportId]) {
        URL.revokeObjectURL(localPreviews[reportId]);
        setLocalPreviews(prev => {
          const next = { ...prev };
          delete next[reportId];
          return next;
        });
      }

      // Close modal if this report was being previewed
      if (selectedReport?.report_id === reportId) {
        setSelectedReport(null);
      }
    } catch (err) {
      const msg = err.message || 'Failed to delete report';
      throw new Error(msg);
    }
  };

  return (
    <ReportContext.Provider
      value={{
        reports,
        uploadStatus,
        uploadProgress,
        selectedReport,
        loading,
        error,
        localPreviews,
        setSelectedReport,
        fetchReports,
        uploadReportFile,
        deleteReportFile,
        updateReportStatus,
        setUploadStatus,
        setError,
      }}
    >
      {children}
    </ReportContext.Provider>
  );
};

export const useReport = () => {
  const context = useContext(ReportContext);
  if (!context) {
    throw new Error('useReport must be used within a ReportProvider');
  }
  return context;
};

export default ReportContext;
