# ARM – Animal Rescue Mission
> **Tagline**: Report. Respond. Rescue.

A unified responsive React web application connecting Citizens, Volunteers, Veterinarians / NGOs, and Administrators for coordinated emergency animal rescue, rehabilitation, foster care, and adoption.

## Key Features (Phase 1)
- **Citizen Interface**: Animal reporting with camera snapshot / file upload, interactive GPS map pinning, duplicate detection, report tracking, adoption inquiries.
- **Volunteer Interface**: Proximity-based matching, service radius filter, online availability toggle, active mission tracking, status advancement.
- **Vet / NGO Interface**: Patient handover intake, clinical treatment notes, rehabilitation tracker, adoption listing creator.
- **Admin Hub**: Recharts visualizations (species breakdown, severity distribution, response time calculation), volunteer & NGO verification management, case moderation.
- **Geospatial Intelligence**: React-Leaflet + OpenStreetMap with custom severity markers.
- **Future AI Readiness**: Isolated aiAssessment data structure initialized for Phase 2 CNN integration.
- **Firebase & Resilient Sandbox**: Firebase Auth, Firestore, Storage, Security Rules + local persistent testing fallback.

## Getting Started
`ash
npm install
npm run dev
`