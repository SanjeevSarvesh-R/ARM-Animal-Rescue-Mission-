import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../services/firebase/firebase';
import {
  loginUser,
  registerUser,
  logoutUser,
  resetPassword,
  getUserProfile,
  updateUserProfile,
} from '../services/firebase/authService';
import {
  getMockUsers,
  getCurrentMockUserId,
  setCurrentMockUserId,
  subscribeToMockUpdates,
} from '../services/mock/mockStorage';
import { ROLES } from '../constants';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          const uid = firebaseUser.uid;
          // Fast cached profile check
          try {
            const cached = localStorage.getItem(`arm_user_${uid}`);
            if (cached) {
              setCurrentUser(JSON.parse(cached));
              setLoading(false);
            }
          } catch {}

          try {
            const profile = await getUserProfile(uid);
            if (profile) {
              setCurrentUser(profile);
            } else {
              setCurrentUser({
                id: uid,
                email: firebaseUser.email,
                name: firebaseUser.displayName || 'User',
                role: ROLES.CITIZEN,
                verified: true,
              });
            }
          } catch (err) {
            console.error('Error fetching user profile:', err);
          }
        } else {
          setCurrentUser(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Local authenticated session
      const activeId = getCurrentMockUserId();
      if (activeId) {
        const user = getMockUsers().find((u) => u.id === activeId);
        setCurrentUser(user || null);
      } else {
        setCurrentUser(null);
      }
      setLoading(false);

      const unsubMock = subscribeToMockUpdates((event) => {
        if (event.type === 'AUTH_CHANGED' || event.type === 'USERS_UPDATED') {
          const updatedUsers = getMockUsers();
          const currentId = getCurrentMockUserId();
          const found = updatedUsers.find((u) => u.id === currentId);
          setCurrentUser(found || null);
        }
      });
      return () => unsubMock();
    }
  }, []);

  const handleLogin = async (email, password) => {
    const user = await loginUser(email, password);
    setCurrentUser(user);
    return user;
  };

  const handleRegister = async (data) => {
    const user = await registerUser(data);
    setCurrentUser(user);
    return user;
  };

  const handleLogout = async () => {
    await logoutUser();
    setCurrentUser(null);
  };

  const handleUpdateProfile = async (updates) => {
    if (!currentUser) return;
    const updated = await updateUserProfile(currentUser.id, updates);
    setCurrentUser((prev) => ({ ...prev, ...updated }));
    return updated;
  };

  const value = {
    currentUser,
    loading,
    isFirebaseConfigured,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    resetPassword,
    updateProfile: handleUpdateProfile,
    role: currentUser?.role || null,
    isAuthenticated: Boolean(currentUser),
    isVerified: Boolean(currentUser?.verified),
    isAdmin: currentUser?.role === ROLES.ADMIN,
    isVolunteer: currentUser?.role === ROLES.VOLUNTEER,
    isVetOrNgo: currentUser?.role === ROLES.VET || currentUser?.role === ROLES.NGO,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
