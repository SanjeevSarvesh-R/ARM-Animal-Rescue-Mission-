import React, { useState } from 'react';
import { ShieldAlert, X, PhoneCall } from 'lucide-react';
import { SAFETY_DISCLAIMER } from '../../constants';

export default function SafetyBanner({ dismissible = true, compact = false }) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className={`bg-amber-50 border-l-4 border-amber-500 rounded-r-lg p-3.5 shadow-sm ${compact ? 'text-xs' : 'text-sm'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-amber-900">Safety First: </span>
            <span className="text-amber-800">{SAFETY_DISCLAIMER}</span>
            <div className="mt-1 flex items-center gap-2 text-xs font-medium text-amber-900">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>National Animal Distress Helpline: 1962 / +91 80 2222 2222</span>
            </div>
          </div>
        </div>
        {dismissible && (
          <button
            onClick={() => setDismissed(true)}
            className="text-amber-600 hover:text-amber-800 p-1 rounded-md transition-colors"
            title="Dismiss notice"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
