import React from 'react';
import { SEVERITIES } from '../../constants';
import { AlertTriangle, Flame, Info, AlertOctagon } from 'lucide-react';

const SEVERITY_ICONS = {
  LOW: Info,
  MEDIUM: AlertTriangle,
  HIGH: AlertOctagon,
  CRITICAL: Flame,
};

export default function SeverityBadge({ severity, showDescription = false, className = '' }) {
  const config = SEVERITIES[severity] || SEVERITIES.MEDIUM;
  const IconComponent = SEVERITY_ICONS[severity] || AlertTriangle;
  const isCritical = severity === 'CRITICAL';

  return (
    <div className={`inline-flex flex-col ${className}`}>
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${config.color} ${
          isCritical ? 'animate-pulse' : ''
        }`}
      >
        <IconComponent className="w-3.5 h-3.5" />
        {config.label.toUpperCase()}
      </span>
      {showDescription && (
        <span className="text-[11px] text-slate-500 mt-0.5">{config.description}</span>
      )}
    </div>
  );
}
