import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';
import {
  getMockUsers,
  getMockUserById,
  updateMockUser,
  setCurrentMockUserId,
  getCurrentMockUserId,
} from '../mock/mockStorage';
import { ROLES } from '../../constants';

/**
 * Register a new user
 * Note: Role cannot be ADMIN during registration
 */
export async function registerUser({ email, password, name, phone, role = ROLES.CITIZEN, skills = [], animalExperience = '', serviceRadius = 10, orgType = '', services = [] }) {
  // Prevent registering as ADMIN
  const safeRole = role === ROLES.ADMIN ? ROLES.CITIZEN : role;
  const isAutoVerified = safeRole === ROLES.CITIZEN; // Volunteers & Vets require verification

  if (isFirebaseConfigured && auth && db) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    await updateProfile(user, { displayName: name });

    const userData = {
      id: user.uid,
      name,
      email,
      phone: phone || '',
      role: safeRole,
      verified: isAutoVerified,
      skills: skills || [],
      animalExperience: animalExperience || '',
      serviceRadius: Number(serviceRadius) || 10,
      orgType: orgType || '',
      services: services || [],
      profileImage: `https://api.dicebear.com/7.x/bottts/svg?seed=${user.uid}`,
      createdAt: new Date().toISOString(),
    };

    await setDoc(doc(db, 'users', user.uid), userData);
    return userData;
  } else {
    // Mock / Demo Sandbox Mode
    const users = getMockUsers();
    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      throw new Error('An account with this email address already exists.');
    }

    const newUser = {
      id: 'usr_' + Date.now().toString(36),
      name,
      email,
      phone: phone || '',
      role: safeRole,
      verified: isAutoVerified,
      skills: skills || [],
      animalExperience: animalExperience || '',
      serviceRadius: Number(serviceRadius) || 10,
      orgType: orgType || '',
      services: services || [],
      profileImage: `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    localStorage.setItem('arm_users_v1', JSON.stringify(users));
    setCurrentMockUserId(newUser.id);
    return newUser;
  }
}

/**
 * Log in an existing user
 */
export async function loginUser(email, password) {
  if (isFirebaseConfigured && auth && db) {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
    if (userDoc.exists()) {
      return userDoc.data();
    }
    return {
      id: userCredential.user.uid,
      email: userCredential.user.email,
      name: userCredential.user.displayName || 'User',
      role: ROLES.CITIZEN,
    };
  } else {
    // Mock / Demo mode login
    const users = getMockUsers();
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      setCurrentMockUserId(found.id);
      return found;
    }
    // If not found in seed, create a standard session
    const fallbackUser = {
      id: 'usr_' + Math.random().toString(36).substring(2, 9),
      name: email.split('@')[0],
      email,
      role: ROLES.CITIZEN,
      verified: true,
      createdAt: new Date().toISOString(),
    };
    users.push(fallbackUser);
    localStorage.setItem('arm_users_v1', JSON.stringify(users));
    setCurrentMockUserId(fallbackUser.id);
    return fallbackUser;
  }
}

/**
 * Log out
 */
export async function logoutUser() {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
  // Clear or reset mock active user
  setCurrentMockUserId('user_citizen_1');
}

/**
 * Password Reset
 */
export async function resetPassword(email) {
  if (isFirebaseConfigured && auth) {
    await sendPasswordResetEmail(auth, email);
    return true;
  }
  return true; // simulated in demo mode
}

/**
 * Get user profile
 */
export async function getUserProfile(userId) {
  if (isFirebaseConfigured && db) {
    const docSnap = await getDoc(doc(db, 'users', userId));
    return docSnap.exists() ? docSnap.data() : null;
  }
  return getMockUserById(userId);
}

/**
 * Update user profile
 */
export async function updateUserProfile(userId, updates) {
  if (isFirebaseConfigured && db) {
    const docRef = doc(db, 'users', userId);
    await updateDoc(docRef, updates);
    return { id: userId, ...updates };
  }
  return updateMockUser(userId, updates);
}
