/**
 * Reports API Service
 * ====================
 * Connects to FastAPI /report/* endpoints.
 *
 * Endpoints:
 *   POST /report/upload             → ReportUploadResponse
 *   GET  /report/history            → ReportHistoryResponse
 *   GET  /report/{id}/status        → ReportStatusResponse
 *   GET  /report/{id}/analysis      → AnalysisResult
 *   POST /report/{id}/retry         → { message, status }
 */

import apiClient from './axios';

/**
 * Upload a medical or nutrition report file.
 * @param {File} file — PDF, PNG, or JPG file
 * @returns {Promise<{ report_id: string, message: string, status: string }>}
 */
export const uploadReport = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post('/report/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

/**
 * Fetch the authenticated user's paginated report history.
 * @param {{ page?: number, page_size?: number }} params
 * @returns {Promise<{ reports: object[], total: number, page: number, page_size: number }>}
 */
export const getReportHistory = async ({ page = 1, page_size = 10 } = {}) => {
  const response = await apiClient.get('/report/history', {
    params: { page, page_size },
  });
  return response.data;
};

/**
 * Poll the processing/analysis status of a single report.
 * @param {string} reportId
 * @returns {Promise<{ status: string, error_message?: string }>}
 */
export const getReportStatus = async (reportId) => {
  const response = await apiClient.get(`/report/${reportId}/status`);
  return response.data;
};

/**
 * Retrieve the completed structured AI medical analysis for a report.
 * @param {string} reportId
 * @returns {Promise<AnalysisResult>}
 */
export const getReportAnalysis = async (reportId) => {
  const response = await apiClient.get(`/report/${reportId}/analysis`);
  return response.data;
};

/**
 * Retry analysis for a previously failed report.
 * @param {string} reportId
 * @returns {Promise<{ message: string, status: string }>}
 */
export const retryReportAnalysis = async (reportId) => {
  const response = await apiClient.post(`/report/${reportId}/retry`);
  return response.data;
};
