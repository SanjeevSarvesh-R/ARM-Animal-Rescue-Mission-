export const ROLES = {
  CITIZEN: 'CITIZEN',
  VOLUNTEER: 'VOLUNTEER',
  VET: 'VET',
  NGO: 'NGO',
  ADMIN: 'ADMIN',
};

export const ANIMAL_TYPES = [
  'Dog',
  'Cat',
  'Bird',
  'Cow',
  'Other',
  'Unknown',
];

export const CONDITIONS = [
  'Injured',
  'Trapped',
  'Abandoned',
  'Sick-looking',
  'Road Accident',
  'Aggressive/Distressed',
  'Other',
];

export const SEVERITIES = {
  LOW: {
    label: 'Low',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    dotColor: '#3b82f6',
    description: 'Stable condition, no immediate life danger',
  },
  MEDIUM: {
    label: 'Medium',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    dotColor: '#f59e0b',
    description: 'Requires attention within 4-6 hours',
  },
  HIGH: {
    label: 'High',
    color: 'bg-orange-100 text-orange-800 border-orange-200',
    dotColor: '#f97316',
    description: 'Significant injury or distress, needs swift rescue',
  },
  CRITICAL: {
    label: 'Critical',
    color: 'bg-red-100 text-red-800 border-red-200',
    dotColor: '#ef4444',
    description: 'Life threatening or severe trauma, immediate response required',
  },
};

export const RESCUE_STATUSES = {
  REPORTED: {
    label: 'Reported',
    color: 'bg-slate-100 text-slate-800 border-slate-200',
    step: 1,
    description: 'Citizen report received and waiting for triage/assignment',
  },
  ASSIGNED: {
    label: 'Assigned',
    color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    step: 2,
    description: 'Notified nearby volunteers',
  },
  VOLUNTEER_ACCEPTED: {
    label: 'Volunteer Accepted',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    step: 3,
    description: 'A verified volunteer has accepted the rescue call',
  },
  EN_ROUTE: {
    label: 'En Route',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    step: 4,
    description: 'Volunteer is currently traveling to the rescue location',
  },
  RESCUED: {
    label: 'Rescued',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    step: 5,
    description: 'Animal secured safely by rescuer',
  },
  VET_OR_NGO_HANDOVER: {
    label: 'Vet / NGO Handover',
    color: 'bg-teal-100 text-teal-800 border-teal-200',
    step: 6,
    description: 'Transferred to veterinary clinic or partner shelter',
  },
  RECOVERY: {
    label: 'In Recovery',
    color: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    step: 7,
    description: 'Under medical treatment, rehabilitation or observation',
  },
  FOSTER: {
    label: 'In Foster Care',
    color: 'bg-pink-100 text-pink-800 border-pink-200',
    step: 8,
    description: 'Placed with a temporary foster caregiver',
  },
  ADOPTION: {
    label: 'Up For Adoption',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    step: 9,
    description: 'Ready for permanent loving adoption',
  },
  RELEASED: {
    label: 'Released to Habitat',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    step: 10,
    description: 'Animal successfully treated and released back to its safe native habitat or territory',
  },
  SHELTERED: {
    label: 'In Sanctuary / Shelter',
    color: 'bg-violet-100 text-violet-800 border-violet-200',
    step: 10,
    description: 'Admitted to permanent animal shelter or sanctuary for lifelong care',
  },
  CLOSED: {
    label: 'Case Closed',
    color: 'bg-green-100 text-green-800 border-green-200',
    step: 11,
    description: 'Animal recovered, released, adopted or case concluded',
  },
};

export const NGO_SERVICES = [
  'Emergency rescue',
  'Veterinary care',
  'Shelter',
  'Foster',
  'Adoption',
  'Transportation',
];

export const SAFETY_DISCLAIMER =
  'ARM is an emergency coordination platform. For your safety, do not approach or handle injured, aggressive, unconscious, or potentially dangerous animals. Await trained volunteers or veterinary professionals.';
