import React from 'react';
import { RESCUE_STATUSES } from '../../constants';
import { 
  AlertCircle, 
  UserCheck, 
  Truck, 
  ShieldCheck, 
  HeartHandshake, 
  Activity, 
  Home, 
  Heart, 
  CheckCircle2 
} from 'lucide-react';

const STATUS_ICONS = {
  REPORTED: AlertCircle,
  ASSIGNED: UserCheck,
  VOLUNTEER_ACCEPTED: UserCheck,
  EN_ROUTE: Truck,
  RESCUED: ShieldCheck,
  VET_OR_NGO_HANDOVER: HeartHandshake,
  RECOVERY: Activity,
  FOSTER: Home,
  ADOPTION: Heart,
  CLOSED: CheckCircle2,
};

export default function StatusBadge({ status, className = '' }) {
  const config = RESCUE_STATUSES[status] || {
    label: status ? status.replace(/_/g, ' ') : 'Unknown',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const IconComponent = STATUS_ICONS[status] || AlertCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.color} ${className}`}
    >
      <IconComponent className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
}
