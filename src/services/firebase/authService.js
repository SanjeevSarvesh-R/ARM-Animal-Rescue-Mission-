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
 * Log in an existing user with automatic provisioning for test accounts
 */
export async function loginUser(email, password) {
  const normalizedEmail = email.trim().toLowerCase();

  if (isFirebaseConfigured && auth && db) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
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
          await updateProfile(cred.user, { displayName: testUser.name });
          
          const profile = {
            id: cred.user.uid,
            name: testUser.name,
            email: normalizedEmail,
            role: testUser.role,
            phone: testUser.phone,
            verified: true,
            createdAt: new Date().toISOString(),
          };

          await setDoc(doc(db, 'users', cred.user.uid), profile);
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
