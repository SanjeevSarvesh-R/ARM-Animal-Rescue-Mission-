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
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/firebase';
import {
  getMockAdoptions,
  addMockAdoption,
  subscribeToMockUpdates,
  addMockNotification,
} from '../mock/mockStorage';

export async function getAdoptionListings() {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'adoptions'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data());
  }
  return getMockAdoptions();
}

export function subscribeToAdoptions(callback) {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'adoptions'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map((d) => d.data()));
    });
  }

  callback(getMockAdoptions());
  return subscribeToMockUpdates(() => {
    callback(getMockAdoptions());
  });
}

export async function createAdoptionListing(listingData, user) {
  const listingId = 'adopt_' + Date.now().toString(36);
  const newListing = {
    id: listingId,
    animalName: listingData.animalName,
    animalType: listingData.animalType || 'Dog',
    breed: listingData.breed || 'Mixed',
    age: listingData.age || 'Unknown',
    sex: listingData.sex || 'Unknown',
    healthStatus: listingData.healthStatus || 'Healthy',
    description: listingData.description || '',
    photo: listingData.photo || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80',
    location: listingData.location || 'Bangalore',
    organizationId: user ? user.id : 'org_default',
    organizationName: user ? user.name : 'Animal Welfare Trust',
    adoptionStatus: 'AVAILABLE',
    createdAt: new Date().toISOString(),
    inquiries: [],
  };

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'adoptions', listingId), newListing);
    return newListing;
  }

  return addMockAdoption(newListing);
}

export async function submitAdoptionInterest(adoptionId, citizenData) {
  const note = {
    id: 'inq_' + Date.now().toString(36),
    applicantName: citizenData.name,
    applicantEmail: citizenData.email,
    applicantPhone: citizenData.phone,
    housingType: citizenData.housingType || 'Apartment',
    hasOtherPets: citizenData.hasOtherPets || false,
    message: citizenData.message || '',
    submittedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    const docRef = doc(db, 'adoptions', adoptionId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const currentInquiries = snap.data().inquiries || [];
      await updateDoc(docRef, { inquiries: [...currentInquiries, note] });
    }
  } else {
    const adoptions = getMockAdoptions();
    const index = adoptions.findIndex((a) => a.id === adoptionId);
    if (index !== -1) {
      if (!adoptions[index].inquiries) adoptions[index].inquiries = [];
      adoptions[index].inquiries.push(note);
      localStorage.setItem('arm_adoptions_v1', JSON.stringify(adoptions));

      // Notify the organization / shelter
      if (adoptions[index].organizationId) {
        addMockNotification({
          userId: adoptions[index].organizationId,
          title: `New Adoption Inquiry for ${adoptions[index].animalName}`,
          message: `${citizenData.name} has submitted an adoption application.`,
          type: 'ADOPTION_INQUIRY',
          link: `/adoption`,
        });
      }
    }
  }

  return true;
}
