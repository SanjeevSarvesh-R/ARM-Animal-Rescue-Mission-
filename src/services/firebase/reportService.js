import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { uploadAnimalImage } from '../supabase/supabaseStorage';
import {
  getMockReports,
  getMockReportById,
  addMockReport,
  updateMockReport,
  deleteMockReport,
  subscribeToMockUpdates,
} from '../mock/mockStorage';

/**
 * Validates and uploads an animal report image to Supabase Storage (animal-images bucket).
 */
export async function uploadReportImage(reportId, imageFileOrBlob) {
  return await uploadAnimalImage(imageFileOrBlob, reportId);
}

/**
 * Creates a new animal rescue report
 */
export async function createRescueReport(reportData, imageFileOrBlob, user) {
  const reportId = 'rep_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5);

  let imageURL = reportData.imageURL || null;
  if (imageFileOrBlob) {
    imageURL = await uploadReportImage(reportId, imageFileOrBlob);
  }

  const newReport = {
    id: reportId,
    reporterId: user ? user.id : 'anonymous_citizen',
    reporterName: reportData.reporterName || (user ? user.name : 'Citizen Reporter'),
    reporterPhone: reportData.reporterPhone || (user ? user.phone : '') || '',
    reporterEmail: reportData.reporterEmail || (user ? user.email : '') || '',
    animalType: reportData.animalType || 'Unknown',
    condition: reportData.condition || 'Distressed',
    severity: reportData.severity || 'MEDIUM',
    description: reportData.description || '',
    imageURL: imageURL || 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=800&q=80',
    latitude: Number(reportData.latitude),
    longitude: Number(reportData.longitude),
    locationAccuracy: Number(reportData.locationAccuracy) || 10,
    address: reportData.address || `${Number(reportData.latitude).toFixed(4)}, ${Number(reportData.longitude).toFixed(4)}`,
    status: 'REPORTED',
    aiAssessment: {
      status: 'not_analyzed',
      category: null,
      confidence: null,
      modelVersion: null,
    },
    assignedVolunteerId: null,
    assignedOrganizationId: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    timeline: [
      {
        status: 'REPORTED',
        timestamp: new Date().toISOString(),
        actor: user ? `${user.name} (Citizen)` : 'Citizen Reporter',
        note: 'Report registered with location coordinates and distress details.',
      },
    ],
  };

  // Cache locally first for instant navigation
  addMockReport(newReport);

  if (isFirebaseConfigured && db) {
    try {
      const savePromise = setDoc(doc(db, 'reports', reportId), newReport);
      const timeoutPromise = new Promise((resolve) => setTimeout(resolve, 1500));
      await Promise.race([savePromise, timeoutPromise]);
    } catch (err) {
      console.warn('[ARM] Background Firestore report sync:', err);
    }
  }

  return newReport;
}

/**
 * Fetch a single report by ID with instant cache check
 */
export async function getRescueReport(reportId) {
  // Check local cache first
  const cached = getMockReportById(reportId);
  if (cached) return cached;

  if (isFirebaseConfigured && db) {
    try {
      const docPromise = getDoc(doc(db, 'reports', reportId));
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 1500));
      const docSnap = await Promise.race([docPromise, timeoutPromise]);
      if (docSnap && docSnap.exists()) {
        return docSnap.data();
      }
    } catch {}
  }
  return cached || null;
}

/**
 * Real-time subscription to reports list with local cache fallback & seamless merge
 */
export function subscribeToReports(callback) {
  // 1. Send cached/local reports immediately
  const initialReports = getMockReports();
  callback(initialReports);

  // 2. Setup live Firestore listener if available
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
      const unsubFirestore = onSnapshot(
        q,
        (snapshot) => {
          const firestoreReports = snapshot.docs.map((d) => d.data());
          // Merge firestore reports with local mock reports
          const map = new Map();
          initialReports.forEach((r) => map.set(r.id, r));
          firestoreReports.forEach((r) => map.set(r.id, r));
          const merged = Array.from(map.values()).sort(
            (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
          );
          callback(merged);
        },
        (error) => {
          console.warn('[ARM] Firestore reports listener warning:', error.message);
          callback(getMockReports());
        }
      );

      const unsubLocal = subscribeToMockUpdates(() => {
        callback(getMockReports());
      });

      return () => {
        unsubFirestore();
        unsubLocal();
      };
    } catch (e) {
      console.warn('[ARM] Could not attach Firestore listener:', e);
    }
  }

  // Pure local subscriber
  return subscribeToMockUpdates(() => {
    callback(getMockReports());
  });
}

/**
 * Updates a report with state transition verification and offline resilience
 */
export async function updateReportStatus(reportId, updates, actor) {
  // 1. Update local cache immediately for instant UI response (< 5ms)
  const localUpdated = updateMockReport(reportId, updates, actor);

  // 2. Sync to Cloud Firestore without throwing if offline
  if (isFirebaseConfigured && db) {
    try {
      const docRef = doc(db, 'reports', reportId);
      let existing = localUpdated;

      try {
        const docPromise = getDoc(docRef);
        const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 1500));
        const docSnap = await Promise.race([docPromise, timeoutPromise]);
        if (docSnap && docSnap.exists && docSnap.exists()) {
          existing = docSnap.data();
        }
      } catch (readErr) {
        // Use localUpdated as existing baseline if Firestore read is offline
      }

      const updatedTimeline = [...(existing.timeline || [])];
      if (updates.status && updates.status !== existing.status) {
        updatedTimeline.push({
          status: updates.status,
          timestamp: new Date().toISOString(),
          actor: actor?.name || 'System',
          note: updates.statusNote || `Status changed to ${updates.status}`,
        });
      }

      const finalUpdates = {
        ...updates,
        timeline: updatedTimeline,
        updatedAt: new Date().toISOString(),
      };

      await setDoc(docRef, finalUpdates, { merge: true });
      return { ...existing, ...finalUpdates };
    } catch (err) {
      console.warn('[ARM] Firestore updateReportStatus offline sync notice:', err.message);
      return localUpdated;
    }
  }

  return localUpdated;
}

/**
 * Permanently delete a rescue report (by citizen author or admin)
 */
export async function deleteRescueReport(reportId) {
  // Delete from local cache
  deleteMockReport(reportId);

  // Delete from Firestore
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'reports', reportId));
    } catch (err) {
      console.warn('[ARM] Firestore deleteReport offline sync notice:', err.message);
    }
  }

  return true;
}
