import { calculateDistance } from '../../utils/distance';

/**
 * Checks for potential duplicate reports.
 * A potential duplicate is defined as:
 * 1. Same or similar animal type (or 'Unknown')
 * 2. Within a 1 km radius
 * 3. Created within the last 48 hours
 * 4. Case is not CLOSED
 * 
 * @param {Object} newReportCandidate 
 * @param {Array} existingReports 
 * @returns {Object|null} The matching potential duplicate report or null
 */
export function findPotentialDuplicate(newReportCandidate, existingReports = []) {
  if (!newReportCandidate || !newReportCandidate.latitude || !newReportCandidate.longitude) {
    return null;
  }

  const MAX_RADIUS_KM = 1.0; // 1km radius
  const MAX_TIME_WINDOW_MS = 48 * 60 * 60 * 1000; // 48 hours
  const now = Date.now();

  for (const report of existingReports) {
    // Ignore closed cases
    if (report.status === 'CLOSED') continue;

    // Check time window
    const reportTime = new Date(report.createdAt).getTime();
    if (now - reportTime > MAX_TIME_WINDOW_MS) continue;

    // Check animal type similarity
    const sameType =
      report.animalType.toLowerCase() === newReportCandidate.animalType.toLowerCase() ||
      newReportCandidate.animalType === 'Unknown' ||
      report.animalType === 'Unknown';

    if (!sameType) continue;

    // Check spatial distance
    const dist = calculateDistance(
      newReportCandidate.latitude,
      newReportCandidate.longitude,
      report.latitude,
      report.longitude
    );

    if (dist !== null && dist <= MAX_RADIUS_KM) {
      return {
        duplicateReport: report,
        distanceKm: dist,
        confidence: dist < 0.2 ? 'HIGH' : 'MEDIUM',
      };
    }
  }

  return null;
}
