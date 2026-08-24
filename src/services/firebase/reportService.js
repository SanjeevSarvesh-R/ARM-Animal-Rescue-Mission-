import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
  where,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from './firebase';
import {
  getMockReports,
  getMockReportById,
  addMockReport,
  updateMockReport,
  subscribeToMockUpdates,
} from '../mock/mockStorage';

/**
 * Validates and converts file / blob to upload or data URL
 */
export async function uploadReportImage(reportId, imageFileOrBlob) {
  if (!imageFileOrBlob) return null;

  // Validate format
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (imageFileOrBlob.type && !validTypes.includes(imageFileOrBlob.type)) {
    throw new Error('Unsupported image format. Please upload JPG, PNG or WEBP.');
  }

  // Live Firebase Storage
  if (isFirebaseConfigured && storage) {
    const ext = imageFileOrBlob.type ? imageFileOrBlob.type.split('/')[1] : 'jpg';
    const storageRef = ref(storage, `reports/${reportId}/animal-image.${ext}`);
    const snapshot = await uploadBytes(storageRef, imageFileOrBlob);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  }

  // Sandbox / Local fallback: convert to base64 Data URL for persistent preview
  return new Promise((resolve, reject) => {
    if (typeof imageFileOrBlob === 'string') {
      resolve(imageFileOrBlob);
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(imageFileOrBlob);
  });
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
    reporterName: user ? user.name : 'Citizen Reporter',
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

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'reports', reportId), newReport);
    return newReport;
  }

  return addMockReport(newReport);
}

/**
 * Fetch a single report by ID
 */
export async function getRescueReport(reportId) {
  if (isFirebaseConfigured && db) {
    const docSnap = await getDoc(doc(db, 'reports', reportId));
    return docSnap.exists() ? docSnap.data() : null;
  }
  return getMockReportById(reportId);
}

/**
 * Real-time subscription to reports list
 */
export function subscribeToReports(callback) {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const reports = snapshot.docs.map((d) => d.data());
      callback(reports);
    });
  }

  // Initial call with mock data
  callback(getMockReports());
  return subscribeToMockUpdates(() => {
    callback(getMockReports());
  });
}

/**
 * Updates a report with state transition verification
 */
export async function updateReportStatus(reportId, updates, actor) {
  if (isFirebaseConfigured && db) {
    const docRef = doc(db, 'reports', reportId);
    const existingDoc = await getDoc(docRef);
    if (!existingDoc.exists()) throw new Error('Report not found');
    
    const existing = existingDoc.data();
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

    await updateDoc(docRef, finalUpdates);
    return { ...existing, ...finalUpdates };
  }

  return updateMockReport(reportId, updates, actor);
}
