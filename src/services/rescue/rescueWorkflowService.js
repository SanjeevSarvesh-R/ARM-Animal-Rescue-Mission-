import { updateReportStatus } from '../firebase/reportService';
import { ROLES } from '../../constants';

// Allowed Next States map
export const ALLOWED_TRANSITIONS = {
  REPORTED: ['ASSIGNED', 'VOLUNTEER_ACCEPTED', 'CLOSED'],
  ASSIGNED: ['VOLUNTEER_ACCEPTED', 'REPORTED', 'CLOSED'],
  VOLUNTEER_ACCEPTED: ['EN_ROUTE', 'ASSIGNED', 'CLOSED'],
  EN_ROUTE: ['RESCUED', 'VOLUNTEER_ACCEPTED', 'CLOSED'],
  RESCUED: ['VET_OR_NGO_HANDOVER', 'RECOVERY', 'RELEASED', 'SHELTERED', 'CLOSED'],
  VET_OR_NGO_HANDOVER: ['RECOVERY', 'RELEASED', 'SHELTERED', 'CLOSED'],
  RECOVERY: ['FOSTER', 'ADOPTION', 'RELEASED', 'SHELTERED', 'CLOSED'],
  FOSTER: ['ADOPTION', 'RECOVERY', 'RELEASED', 'SHELTERED', 'CLOSED'],
  ADOPTION: ['CLOSED'],
  RELEASED: ['CLOSED'],
  SHELTERED: ['CLOSED'],
  CLOSED: [],
};

/**
 * Checks if a transition is valid
 */
export function isValidTransition(currentStatus, targetStatus) {
  if (!currentStatus || !targetStatus) return false;
  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
  return allowed.includes(targetStatus);
}

/**
 * Concurrency-safe volunteer claim
 */
export async function claimRescueCase(report, volunteerUser) {
  if (!volunteerUser || volunteerUser.role !== ROLES.VOLUNTEER) {
    throw new Error('Only registered volunteers can accept rescue missions.');
  }

  if (!volunteerUser.verified) {
    throw new Error('Your volunteer profile is pending admin verification before you can accept missions.');
  }

  if (report.assignedVolunteerId && report.assignedVolunteerId !== volunteerUser.id) {
    throw new Error('This rescue case has already been accepted by another volunteer.');
  }

  return await updateReportStatus(
    report.id,
    {
      status: 'VOLUNTEER_ACCEPTED',
      assignedVolunteerId: volunteerUser.id,
      assignedVolunteerName: volunteerUser.name,
      statusNote: `Volunteer ${volunteerUser.name} accepted the rescue mission.`,
    },
    volunteerUser
  );
}

/**
 * Updates rescue stage with note
 */
export async function advanceRescueStatus(reportId, currentStatus, newStatus, actorUser, note = '') {
  if (!isValidTransition(currentStatus, newStatus) && actorUser?.role !== ROLES.ADMIN) {
    throw new Error(`Cannot transition case from ${currentStatus} to ${newStatus}.`);
  }

  return await updateReportStatus(
    reportId,
    {
      status: newStatus,
      statusNote: note || `Status transitioned to ${newStatus.replace(/_/g, ' ')}`,
    },
    actorUser
  );
}
