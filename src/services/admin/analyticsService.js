/**
 * Computes administrative metrics and Recharts dataset structures from live reports and users data.
 */
export function calculateAdminMetrics(reports = [], users = []) {
  const totalReports = reports.length;
  
  const activeCases = reports.filter(
    (r) => !['CLOSED', 'RESCUED', 'ADOPTION'].includes(r.status)
  ).length;

  const rescuedAnimals = reports.filter(
    (r) => ['RESCUED', 'VET_OR_NGO_HANDOVER', 'RECOVERY', 'FOSTER', 'ADOPTION', 'CLOSED'].includes(r.status)
  ).length;

  const closedCases = reports.filter((r) => r.status === 'CLOSED').length;
  const pendingReports = reports.filter((r) => r.status === 'REPORTED').length;

  const verifiedVolunteers = users.filter(
    (u) => u.role === 'VOLUNTEER' && u.verified
  ).length;

  const pendingVolunteers = users.filter(
    (u) => u.role === 'VOLUNTEER' && !u.verified
  ).length;

  const verifiedOrganizations = users.filter(
    (u) => (u.role === 'VET' || u.role === 'NGO') && u.verified
  ).length;

  // 1. Reports by Animal Type
  const animalTypeCounts = {};
  reports.forEach((r) => {
    const type = r.animalType || 'Other';
    animalTypeCounts[type] = (animalTypeCounts[type] || 0) + 1;
  });
  const animalTypeChartData = Object.entries(animalTypeCounts).map(([name, count]) => ({
    name,
    count,
  }));

  // 2. Reports by Severity
  const severityCounts = {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
  };
  reports.forEach((r) => {
    if (severityCounts[r.severity] !== undefined) {
      severityCounts[r.severity]++;
    }
  });
  const severityChartData = [
    { name: 'Critical', value: severityCounts.CRITICAL, fill: '#ef4444' },
    { name: 'High', value: severityCounts.HIGH, fill: '#f97316' },
    { name: 'Medium', value: severityCounts.MEDIUM, fill: '#f59e0b' },
    { name: 'Low', value: severityCounts.LOW, fill: '#3b82f6' },
  ];

  // 3. Reports by Status
  const statusCounts = {};
  reports.forEach((r) => {
    const statusKey = (r.status || 'REPORTED').replace(/_/g, ' ');
    statusCounts[statusKey] = (statusCounts[statusKey] || 0) + 1;
  });
  const statusChartData = Object.entries(statusCounts).map(([status, count]) => ({
    status,
    count,
  }));

  // 4. Response Time Calculation (Reported to Accepted/Rescued)
  let totalResponseTimeMinutes = 0;
  let responseCount = 0;

  reports.forEach((r) => {
    if (r.timeline && r.timeline.length > 1) {
      const reportedEvent = r.timeline.find((t) => t.status === 'REPORTED');
      const actionEvent = r.timeline.find((t) =>
        ['ASSIGNED', 'VOLUNTEER_ACCEPTED', 'EN_ROUTE', 'RESCUED'].includes(t.status)
      );

      if (reportedEvent && actionEvent) {
        const start = new Date(reportedEvent.timestamp).getTime();
        const end = new Date(actionEvent.timestamp).getTime();
        const diffMinutes = (end - start) / (1000 * 60);
        if (diffMinutes > 0) {
          totalResponseTimeMinutes += diffMinutes;
          responseCount++;
        }
      }
    }
  });

  const avgResponseTimeMinutes =
    responseCount > 0 ? Math.round(totalResponseTimeMinutes / responseCount) : 25; // actual calculated or default baseline

  // 5. Reports Timeline Trend (Last 7 days)
  const timelineTrend = {};
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  reports.forEach((r) => {
    const date = new Date(r.createdAt);
    const day = dayNames[date.getDay()];
    timelineTrend[day] = (timelineTrend[day] || 0) + 1;
  });

  const timelineChartData = dayNames.map((day) => ({
    day,
    reports: timelineTrend[day] || 0,
  }));

  return {
    totalReports,
    activeCases,
    rescuedAnimals,
    closedCases,
    pendingReports,
    verifiedVolunteers,
    pendingVolunteers,
    verifiedOrganizations,
    avgResponseTimeMinutes,
    animalTypeChartData,
    severityChartData,
    statusChartData,
    timelineChartData,
  };
}
