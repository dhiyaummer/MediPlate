import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, AlertCircle, CheckCircle, HelpCircle } from 'lucide-react';
import { useReport } from '../../context/ReportContext';
import UploadProgress from './UploadProgress';

const ALLOWED_EXTENSIONS = ['pdf', 'png', 'jpg', 'jpeg'];
const ALLOWED_MIME_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const ReportUploader = () => {
  const { uploadReportFile, uploadStatus, uploadProgress } = useReport();
  const [dragActive, setDragActive] = useState(false);
  const [currentFile, setCurrentFile] = useState(null);
  const [validationError, setValidationError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const fileInputRef = useRef(null);

  // File validator check
  const validateFile = (file) => {
    setValidationError('');
    setSuccessMsg('');
    setCurrentFile(null);

    if (!file) return false;

    // Check size limit: 10 MB
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError('File is too large. Maximum allowed size is 10 MB.');
      return false;
    }

    // Check extension and mime type
    const extension = file.name.split('.').pop().toLowerCase();
    const isValidType = ALLOWED_EXTENSIONS.includes(extension) || ALLOWED_MIME_TYPES.includes(file.type);
    
    if (!isValidType) {
      setValidationError(`Unsupported file type. Please upload PDF, PNG, JPG, or JPEG format.`);
      return false;
    }

    setCurrentFile(file);
    return true;
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        triggerUpload(file);
      }
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        triggerUpload(file);
      }
    }
  };

  const triggerUpload = async (file) => {
    try {
      await uploadReportFile(file);
      setSuccessMsg(`Successfully uploaded and parsed "${file.name}"!`);
      // Clear file selection after small timeout
      setTimeout(() => {
        setCurrentFile(null);
      }, 4000);
    } catch (err) {
      setValidationError(err.message || 'An error occurred during file upload.');
      setCurrentFile(null);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="w-full space-y-4">
      {/* Upload Zone Panel */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
        className={`relative w-full py-10 px-6 border-2 border-dashed rounded-3xl cursor-pointer flex flex-col items-center justify-center text-center transition-all duration-300 backdrop-blur-md
          ${dragActive 
            ? 'scale-[1.01] border-rose-500 bg-rose-50/10 dark:bg-rose-955/5 shadow-lg shadow-rose-600/5'
            : 'border-slate-205 dark:border-slate-800 bg-white/40 dark:bg-[#121824]/40 hover:border-slate-350 dark:hover:border-slate-700 hover:bg-white/60 dark:hover:bg-[#121824]/50'
          }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
          onChange={handleChange}
          disabled={uploadStatus === 'uploading'}
        />

        <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-3xl border border-rose-100 dark:border-rose-950/40 flex items-center justify-center mb-4 shadow-inner">
          <UploadCloud className="w-8 h-8 animate-pulse-glow" style={{ animationDuration: '3s' }} />
        </div>

        <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-base leading-tight">
          Drag & Drop medical file here
        </h4>
        <p className="text-xs text-slate-400 mt-1 font-semibold">
          or click to browse local directories
        </p>

        {/* Requirements indicator list */}
        <div className="flex gap-4 text-[10px] text-slate-450 dark:text-slate-500 font-bold uppercase tracking-wider mt-5 bg-slate-50/50 dark:bg-slate-905/30 border border-slate-250/20 dark:border-slate-800/30 px-3.5 py-1.5 rounded-full">
          <span>PDF, PNG, JPG, JPEG</span>
          <span>•</span>
          <span>Max size 10 MB</span>
        </div>
      </div>

      {/* Notifications and Progress Bars */}
      <div className="space-y-3">
        {/* Uploading progress bar */}
        {uploadStatus === 'uploading' && currentFile && (
          <UploadProgress
            progress={uploadProgress}
            fileName={currentFile.name}
            status="uploading"
          />
        )}

        {/* Success state */}
        {uploadStatus === 'success' && successMsg && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-955/10 border border-emerald-100 dark:border-emerald-950 text-emerald-600 dark:text-emerald-450 rounded-2xl flex items-center gap-3 animate-fade-in shadow-inner">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <div className="text-xs font-semibold">
              <span className="font-extrabold block">Success Notification</span>
              {successMsg}
            </div>
          </div>
        )}

        {/* Validation or API failure message */}
        {validationError && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/25 border border-rose-100 dark:border-rose-950 text-rose-600 dark:text-rose-455 rounded-2xl flex items-center gap-3 animate-fade-in shadow-inner">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <div className="text-xs font-semibold">
              <span className="font-extrabold block">Error Notification</span>
              {validationError}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportUploader;
