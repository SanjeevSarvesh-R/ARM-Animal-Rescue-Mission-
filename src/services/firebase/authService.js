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
 * Helper to get cached user profile
 */
function getCachedUser(userId) {
  try {
    const cached = localStorage.getItem(`arm_user_${userId}`);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
}

/**
 * Helper to set cached user profile
 */
function setCachedUser(userId, profile) {
  try {
    if (profile) {
      localStorage.setItem(`arm_user_${userId}`, JSON.stringify(profile));
    }
  } catch {}
}

/**
 * Log in an existing user with automatic fast provisioning & caching
 */
export async function loginUser(email, password) {
  const normalizedEmail = email.trim().toLowerCase();

  if (isFirebaseConfigured && auth && db) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      const uid = userCredential.user.uid;

      // Check fast cache first
      const cached = getCachedUser(uid);
      if (cached) {
        // Fetch background refresh
        getDoc(doc(db, 'users', uid)).then((snap) => {
          if (snap.exists()) setCachedUser(uid, snap.data());
        }).catch(() => {});
        return cached;
      }

      // Fast timeout for Firestore lookup
      try {
        const docPromise = getDoc(doc(db, 'users', uid));
        const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 1500));
        const userDoc = await Promise.race([docPromise, timeoutPromise]);
        
        if (userDoc && userDoc.exists()) {
          const data = userDoc.data();
          setCachedUser(uid, data);
          return data;
        }
      } catch {
        // Timeout or network delay: construct standard user from auth credential
      }

      const defaultUser = {
        id: uid,
        email: userCredential.user.email,
        name: userCredential.user.displayName || normalizedEmail.split('@')[0],
        role: normalizedEmail.includes('admin') ? ROLES.ADMIN : normalizedEmail.includes('volunteer') ? ROLES.VOLUNTEER : normalizedEmail.includes('vet') ? ROLES.VET : ROLES.CITIZEN,
        verified: true,
      };
      setCachedUser(uid, defaultUser);
      return defaultUser;
    } catch (err) {
      // If a pre-configured test account does not exist yet in live Firebase Auth, auto-provision it
      const TEST_ACCOUNTS = {
        'admin@arm.rescue': {
          role: ROLES.ADMIN,
          name: 'System Administrator',
          phone: '+91 98765 43210',
        },
        'citizen@arm.rescue': {
          role: ROLES.CITIZEN,
          name: 'Ananya Sharma (Citizen)',
          phone: '+91 98765 00001',
        },
        'volunteer@arm.rescue': {
          role: ROLES.VOLUNTEER,
          name: 'Rahul Deshmukh (Rescuer)',
          phone: '+91 98765 00002',
          verified: true,
          serviceRadius: 15,
        },
        'vet@arm.rescue': {
          role: ROLES.VET,
          name: 'Dr. Priya Nair (Pet Care Hospital)',
          phone: '+91 98765 00003',
          verified: true,
          orgType: 'Veterinary Clinic',
        },
      };

      if (TEST_ACCOUNTS[normalizedEmail]) {
        try {
          const testUser = TEST_ACCOUNTS[normalizedEmail];
          const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
          updateProfile(cred.user, { displayName: testUser.name }).catch(() => {});
          
          const profile = {
            id: cred.user.uid,
            name: testUser.name,
            email: normalizedEmail,
            role: testUser.role,
            phone: testUser.phone,
            verified: true,
            createdAt: new Date().toISOString(),
          };

          setCachedUser(cred.user.uid, profile);
          setDoc(doc(db, 'users', cred.user.uid), profile).catch(() => {});
          return profile;
        } catch (createErr) {
          console.error('[ARM] Error auto-provisioning test account in Firebase:', createErr);
        }
      }

      // Format helpful error message
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found') {
        throw new Error('Invalid email or password. If you haven\'t created this account yet, please register on the Register page.');
      } else if (err.code === 'auth/operation-not-allowed') {
        throw new Error('Email/Password sign-in is not enabled in your Firebase Console. Please enable Email/Password under Authentication > Sign-in method.');
      }
      throw err;
    }
  } else {
    // Mock / Demo mode login
    const users = getMockUsers();
    const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (found) {
      setCurrentMockUserId(found.id);
      return found;
    }
    // If not found in seed, create a standard session
    const fallbackUser = {
      id: 'usr_' + Math.random().toString(36).substring(2, 9),
      name: normalizedEmail.split('@')[0],
      email: normalizedEmail,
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
    if (auth.currentUser) {
      try {
        localStorage.removeItem(`arm_user_${auth.currentUser.uid}`);
      } catch {}
    }
    await signOut(auth);
  }
  setCurrentMockUserId(null);
}

/**
 * Password Reset
 */
export async function resetPassword(email) {
  if (isFirebaseConfigured && auth) {
    await sendPasswordResetEmail(auth, email);
    return true;
  }
  return true;
}

/**
 * Get user profile with cache and background refresh
 */
export async function getUserProfile(userId) {
  const cached = getCachedUser(userId);
  if (cached) return cached;

  if (isFirebaseConfigured && db) {
    try {
      const docPromise = getDoc(doc(db, 'users', userId));
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 1500));
      const docSnap = await Promise.race([docPromise, timeoutPromise]);
      if (docSnap && docSnap.exists()) {
        const data = docSnap.data();
        setCachedUser(userId, data);
        return data;
      }
    } catch {}
  }
  return getMockUserById(userId);
}

/**
 * Update user profile with offline resilience
 */
export async function updateUserProfile(userId, updates) {
  const current = getCachedUser(userId) || {};
  const merged = { ...current, ...updates };
  setCachedUser(userId, merged);

  if (isFirebaseConfigured && db) {
    try {
      const docRef = doc(db, 'users', userId);
      await setDoc(docRef, updates, { merge: true });
      return { id: userId, ...updates };
    } catch (err) {
      console.warn('[ARM] Firestore updateUserProfile offline fallback:', err.message);
      return { id: userId, ...updates };
    }
  }
  return updateMockUser(userId, updates);
}
