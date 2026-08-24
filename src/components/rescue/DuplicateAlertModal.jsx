import React from 'react';
import { AlertTriangle, ExternalLink, ArrowRight, X } from 'lucide-react';
import { formatDistance } from '../../utils/distance';
import { timeAgo } from '../../utils/formatters';
import SeverityBadge from '../common/SeverityBadge';
import StatusBadge from '../common/StatusBadge';

export default function DuplicateAlertModal({
  isOpen,
  duplicateData,
  onContinue,
  onViewExisting,
  onClose,
}) {
  if (!isOpen || !duplicateData) return null;

  const { duplicateReport, distanceKm } = duplicateData;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-amber-200 animate-in fade-in zoom-in duration-200">
        {/* Modal Header */}
        <div className="bg-amber-500 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-6 h-6 text-amber-100" />
            <h3 className="font-bold text-base">Possible Duplicate Case Detected</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-amber-100 hover:text-white hover:bg-amber-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <p className="text-sm text-slate-600">
            A similar rescue report was submitted recently within{' '}
            <span className="font-semibold text-slate-900">{formatDistance(distanceKm)}</span>.
            Please verify if you are reporting the same animal to avoid duplicate volunteer dispatches.
          </p>

          {/* Existing Case Snippet Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex gap-3.5 items-start">
            {duplicateReport.imageURL ? (
              <img
                src={duplicateReport.imageURL}
                alt="Reported animal"
                className="w-20 h-20 rounded-lg object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-20 h-20 rounded-lg bg-slate-200 flex items-center justify-center text-xs text-slate-400 shrink-0">
                No photo
              </div>
            )}
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-bold text-slate-900 text-sm truncate">
                  {duplicateReport.animalType} ({duplicateReport.condition})
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <SeverityBadge severity={duplicateReport.severity} />
                <StatusBadge status={duplicateReport.status} />
              </div>
              <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                {duplicateReport.description || duplicateReport.address}
              </p>
              <div className="text-[11px] text-slate-400">
                Reported {timeAgo(duplicateReport.createdAt)}
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-500 bg-amber-50 p-2.5 rounded-lg border border-amber-100">
            💡 If this is the exact same animal, you can view the live status of the existing report instead of creating a duplicate.
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onViewExisting}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-medium text-sm transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            View Existing Case
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm transition-colors shadow-sm"
          >
            <span>Continue Reporting</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
