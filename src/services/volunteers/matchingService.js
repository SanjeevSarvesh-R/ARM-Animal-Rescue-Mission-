import { calculateDistance } from '../../utils/distance';

/**
 * Matches available verified volunteers to a rescue case based on distance and service radius.
 * 
 * @param {Object} report 
 * @param {Array} volunteers 
 * @returns {Array} List of matched volunteers sorted by distance
 */
export function matchVolunteersForReport(report, volunteers = []) {
  if (!report || !report.latitude || !report.longitude) return [];

  const matched = [];

  for (const vol of volunteers) {
    // Only verified and available volunteers
    if (!vol.verified || !vol.availability || !vol.location) continue;

    const dist = calculateDistance(
      report.latitude,
      report.longitude,
      vol.location.latitude,
      vol.location.longitude
    );

    if (dist === null) continue;

    const radius = vol.serviceRadius || 10; // default 10km radius

    // If within volunteer's service radius
    if (dist <= radius) {
      matched.push({
        volunteer: vol,
        distanceKm: dist,
        withinRadius: true,
      });
    }
  }

  // Sort closest first
  matched.sort((a, b) => a.distanceKm - b.distanceKm);

  return matched;
}
