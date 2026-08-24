import React from 'react';
import { RESCUE_STATUSES } from '../../constants';
import { formatDateTime } from '../../utils/formatters';
import { CheckCircle2, Clock, Circle, ArrowRight } from 'lucide-react';

const STANDARD_STEPS = [
  'REPORTED',
  'ASSIGNED',
  'VOLUNTEER_ACCEPTED',
  'EN_ROUTE',
  'RESCUED',
  'VET_OR_NGO_HANDOVER',
  'RECOVERY',
  'CLOSED',
];

export default function RescueTimeline({ currentStatus, timeline = [], isAdoptionTrack = false }) {
  const currentConfig = RESCUE_STATUSES[currentStatus] || RESCUE_STATUSES.REPORTED;
  const currentStepNumber = currentConfig.step || 1;

  return (
    <div className="space-y-6">
      {/* Progress Step Bar */}
      <div className="overflow-x-auto pb-2">
        <div className="flex items-center min-w-[650px] justify-between relative px-2">
          {/* Connector Line */}
          <div className="absolute top-4 left-6 right-6 h-0.5 bg-slate-200 -z-0" />

          {STANDARD_STEPS.map((stepKey, idx) => {
            const stepConfig = RESCUE_STATUSES[stepKey];
            const isCompleted = stepConfig.step < currentStepNumber;
            const isCurrent = stepKey === currentStatus;
            const isPending = stepConfig.step > currentStepNumber;

            return (
              <div key={stepKey} className="flex flex-col items-center relative z-10">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                    isCurrent
                      ? 'bg-brand-600 text-white ring-4 ring-brand-100 shadow-md scale-110'
                      : isCompleted
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white border-2 border-slate-300 text-slate-400'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </div>
                <span
                  className={`text-[11px] font-medium mt-2 text-center max-w-[70px] leading-tight ${
                    isCurrent
                      ? 'text-brand-700 font-bold'
                      : isCompleted
                      ? 'text-slate-700'
                      : 'text-slate-400'
                  }`}
                >
                  {stepConfig.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Event Log */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
          Case Activity History
        </h4>
        <div className="space-y-4 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200">
          {timeline && timeline.length > 0 ? (
            timeline.map((event, index) => {
              const config = RESCUE_STATUSES[event.status] || {};
              return (
                <div key={index} className="flex items-start gap-4 relative pl-1">
                  <div className="w-6 h-6 rounded-full bg-white border-2 border-brand-500 text-brand-600 flex items-center justify-center shrink-0 z-10 mt-0.5 shadow-sm">
                    <div className="w-2 h-2 rounded-full bg-brand-600" />
                  </div>
                  <div className="flex-1 bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800 text-sm">
                        {config.label || event.status}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {formatDateTime(event.timestamp)}
                      </span>
                    </div>
                    {event.actor && (
                      <p className="text-xs text-slate-500 font-medium">
                        By: <span className="text-slate-700">{event.actor}</span>
                      </p>
                    )}
                    {event.note && (
                      <p className="text-xs text-slate-600 mt-1 bg-white p-2 rounded-md border border-slate-100">
                        {event.note}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-xs text-slate-400 pl-6">No historical updates recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
