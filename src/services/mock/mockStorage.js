import {
  INITIAL_USERS,
  INITIAL_REPORTS,
  INITIAL_ADOPTIONS,
  INITIAL_NOTIFICATIONS,
} from './seedData';

const STORAGE_KEYS = {
  USERS: 'arm_users_v1',
  REPORTS: 'arm_reports_v1',
  ADOPTIONS: 'arm_adoptions_v1',
  NOTIFICATIONS: 'arm_notifications_v1',
  CURRENT_USER_ID: 'arm_current_user_id_v1',
};

// Initialize Storage with Seed Data if empty
export function initMockStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.REPORTS)) {
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(INITIAL_REPORTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ADOPTIONS)) {
    localStorage.setItem(STORAGE_KEYS.ADOPTIONS, JSON.stringify(INITIAL_ADOPTIONS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID)) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, 'user_citizen_1');
  }
}

// Event system for reactive local updates
const listeners = new Set();
export function subscribeToMockUpdates(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function notifyUpdate(type, payload) {
  listeners.forEach((cb) => {
    try {
      cb({ type, payload });
    } catch (err) {
      console.error('Subscriber callback error', err);
    }
  });
}

// User CRUD
export function getMockUsers() {
  initMockStorage();
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
  } catch (e) {
    return INITIAL_USERS;
  }
}

export function getMockUserById(id) {
  const users = getMockUsers();
  return users.find((u) => u.id === id) || null;
}

export function updateMockUser(id, updates) {
  const users = getMockUsers();
  const index = users.findIndex((u) => u.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    notifyUpdate('USERS_UPDATED', users[index]);
    return users[index];
  }
  return null;
}

// Reports CRUD
export function getMockReports() {
  initMockStorage();
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.REPORTS)) || [];
  } catch (e) {
    return INITIAL_REPORTS;
  }
}

export function getMockReportById(id) {
  const reports = getMockReports();
  return reports.find((r) => r.id === id) || null;
}

export function addMockReport(newReport) {
  const reports = getMockReports();
  const reportWithDefaults = {
    id: 'rep_' + Date.now().toString(36),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'REPORTED',
    aiAssessment: {
      status: 'not_analyzed',
      category: null,
      confidence: null,
      modelVersion: null,
    },
    timeline: [
      {
        status: 'REPORTED',
        timestamp: new Date().toISOString(),
        actor: newReport.reporterName || 'Citizen',
        note: 'Animal distress report created.',
      },
    ],
    ...newReport,
  };

  reports.unshift(reportWithDefaults);
  localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));

  // Auto-generate notification for reporter
  if (reportWithDefaults.reporterId) {
    addMockNotification({
      userId: reportWithDefaults.reporterId,
      title: 'Rescue Report Received',
      message: `Your report for a ${reportWithDefaults.animalType} has been logged. Our volunteer network has been alerted.`,
      type: 'REPORT_SUBMITTED',
      link: `/cases/${reportWithDefaults.id}`,
    });
  }

  // Alert all verified volunteers
  const volunteers = getMockUsers().filter((u) => u.role === 'VOLUNTEER' && u.verified);
  volunteers.forEach((vol) => {
    addMockNotification({
      userId: vol.id,
      title: `Emergency Case: ${reportWithDefaults.animalType} (${reportWithDefaults.severity})`,
      message: `A new rescue report was logged in your area: ${reportWithDefaults.condition}.`,
      type: 'NEARBY_CASE',
      link: `/cases/${reportWithDefaults.id}`,
    });
  });

  notifyUpdate('REPORT_ADDED', reportWithDefaults);
  return reportWithDefaults;
}

export function updateMockReport(id, updates, actorInfo = null) {
  const reports = getMockReports();
  const index = reports.findIndex((r) => r.id === id);
  if (index === -1) return null;

  const current = reports[index];
  const newTimeline = [...(current.timeline || [])];

  if (updates.status && updates.status !== current.status) {
    newTimeline.push({
      status: updates.status,
      timestamp: new Date().toISOString(),
      actor: actorInfo?.name || 'System Operator',
      note: updates.statusNote || `Status changed to ${updates.status}`,
    });

    // Notify original reporter
    if (current.reporterId) {
      addMockNotification({
        userId: current.reporterId,
        title: `Status Update: ${updates.status}`,
        message: `Your report #${current.id} for the ${current.animalType} is now ${updates.status.replace(/_/g, ' ')}.`,
        type: 'STATUS_UPDATE',
        link: `/cases/${current.id}`,
      });
    }
  }

  reports[index] = {
    ...current,
    ...updates,
    timeline: newTimeline,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
  notifyUpdate('REPORT_UPDATED', reports[index]);
  return reports[index];
}

export function deleteMockReport(id) {
  const reports = getMockReports();
  const filtered = reports.filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(filtered));
  notifyUpdate('REPORT_DELETED', { id });
  return true;
}

// Adoptions CRUD
export function getMockAdoptions() {
  initMockStorage();
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.ADOPTIONS)) || [];
  } catch (e) {
    return INITIAL_ADOPTIONS;
  }
}

export function addMockAdoption(listing) {
  const adoptions = getMockAdoptions();
  const newListing = {
    id: 'adopt_' + Date.now().toString(36),
    createdAt: new Date().toISOString(),
    adoptionStatus: 'AVAILABLE',
    ...listing,
  };
  adoptions.unshift(newListing);
  localStorage.setItem(STORAGE_KEYS.ADOPTIONS, JSON.stringify(adoptions));
  notifyUpdate('ADOPTION_ADDED', newListing);
  return newListing;
}

// Notifications CRUD
export function getMockNotifications(userId) {
  initMockStorage();
  try {
    const notifs = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) || [];
    if (!userId) return notifs;
    return notifs.filter((n) => n.userId === userId);
  } catch (e) {
    return INITIAL_NOTIFICATIONS;
  }
}

export function addMockNotification(notif) {
  const notifs = getMockNotifications();
  const newNotif = {
    id: 'notif_' + Date.now().toString(36),
    read: false,
    timestamp: new Date().toISOString(),
    ...notif,
  };
  notifs.unshift(newNotif);
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
  notifyUpdate('NOTIFICATION_ADDED', newNotif);
  return newNotif;
}

export function markMockNotificationAsRead(id) {
  const notifs = getMockNotifications();
  const index = notifs.findIndex((n) => n.id === id);
  if (index !== -1) {
    notifs[index].read = true;
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
    notifyUpdate('NOTIFICATION_UPDATED', notifs[index]);
  }
}

// Current User Session for Mock Mode
export function getCurrentMockUserId() {
  initMockStorage();
  return localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID) || 'user_citizen_1';
}

export function setCurrentMockUserId(id) {
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, id);
  notifyUpdate('AUTH_CHANGED', id);
}
