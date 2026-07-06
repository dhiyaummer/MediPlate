/**
 * Report Service
 * ==============
 * Interacts with the FastAPI report endpoints.
 * Automatically uses JWT authentication from `apiClient` request interceptor.
 */

import apiClient from '../api/axios';

export const reportService = {
  /**
   * Upload a medical/nutrition report (PDF, PNG, JPG, JPEG) to the backend.
   * Tracks upload progress via an optional callback.
   * @param {File} file - The file element to upload
   * @param {function} onUploadProgress - Callback to track upload progress
   */
  uploadReport: async (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/report/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onUploadProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onUploadProgress(percentCompleted);
        }
      },
    });

    return response.data;
  },

  /**
   * Fetches paginated list of uploading history.
   * @param {number} page - Page number (1-indexed)
   * @param {number} pageSize - Number of items per page
   */
  getReportHistory: async (page = 1, pageSize = 10) => {
    const response = await apiClient.get('/report/history', {
      params: {
        page,
        page_size: pageSize,
      },
    });
    return response.data;
  },

  /**
   * Gets the parsing status of a report.
   * @param {string} reportId - The unique ID of the report
   */
  getReportStatus: async (reportId) => {
    const response = await apiClient.get(`/report/${reportId}/status`);
    return response.data;
  },

  /**
   * Gets the complete parsed AI medical report outcomes.
   * @param {string} reportId - The unique ID of the report
   */
  getReportAnalysis: async (reportId) => {
    const response = await apiClient.get(`/report/${reportId}/analysis`);
    return response.data;
  },

  /**
   * Triggers a parsing retry request for a failed analysis.
   * @param {string} reportId - The unique ID of the report
   */
  retryReportAnalysis: async (reportId) => {
    const response = await apiClient.post(`/report/${reportId}/retry`);
    return response.data;
  },

  /**
   * Deletes a report (Simulated/Placeholder deletion).
   * @param {string} reportId - The unique ID of the report
   */
  deleteReport: async (reportId) => {
    // Standard placeholder simulation
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      success: true,
      message: `Report ${reportId} deleted successfully (simulated).`,
    };
  },
};

export default reportService;
