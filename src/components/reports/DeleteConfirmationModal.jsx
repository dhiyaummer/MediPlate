import React, { useState } from 'react';
import { AlertCircle, Trash2 } from 'lucide-react';

const DeleteConfirmationModal = ({ report, onConfirm, onCancel }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  if (!report) return null;

  const handleConfirm = async () => {
    setIsDeleting(true);
    setError('');
    try {
      await onConfirm(report.report_id);
    } catch (err) {
      setError(err.message || 'Failed to remove file.');
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05060d]/65 backdrop-blur-md animate-fade-in shadow-2xl">
      <div className="glass-panel w-full max-w-md rounded-3xl overflow-hidden border border-slate-200/50 dark:border-slate-805/75">
        
        {/* Body */}
        <div className="p-6 text-center space-y-4">
          <div className="w-14 h-14 bg-rose-50 dark:bg-rose-955/10 border border-rose-100 dark:border-rose-950/20 text-rose-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <AlertCircle className="w-7 h-7" />
          </div>
          
          <div className="space-y-1.5 animate-pulse-glow" style={{ animationDuration: '4s' }}>
            <h3 className="font-extrabold text-slate-850 dark:text-slate-100 text-lg leading-tight">
              Delete Report File?
            </h3>
            <p className="text-xs text-slate-450 dark:text-slate-500 font-medium leading-relaxed px-2">
              Are you sure you want to remove <b className="text-slate-700 dark:text-slate-350">{report.file_name}</b>? This action cannot be undone.
            </p>
          </div>

          {error && (
            <p className="text-[11px] font-semibold text-rose-600 bg-rose-50 dark:bg-rose-950/20 px-3 py-2 rounded-xl border border-rose-100 dark:border-rose-950/40">
              {error}
            </p>
          )}
        </div>

        {/* Buttons */}
        <div className="p-5 border-t border-slate-100 dark:border-slate-850 flex space-x-3 bg-slate-50/50 dark:bg-slate-905/5">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl border border-slate-205 dark:border-slate-800 text-slate-650 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-xs transition-colors focus:outline-none disabled:opacity-50"
          >
            Cancel
          </button>
          
          <button
            type="button"
            disabled={isDeleting}
            onClick={handleConfirm}
            className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-600/10 hover:shadow-lg transition-all flex items-center justify-center gap-1.5 focus:outline-none disabled:opacity-50"
          >
            {isDeleting ? (
              <>
                <span className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                Confirm Delete
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default DeleteConfirmationModal;
