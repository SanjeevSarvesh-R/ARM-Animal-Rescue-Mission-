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
  const [demoAccounts, setDemoAccounts] = useState([]);

  useEffect(() => {
    // Load mock accounts for quick testing switcher
    setDemoAccounts(getMockUsers());

    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          const profile = await getUserProfile(firebaseUser.uid);
          setCurrentUser(
            profile || {
              id: firebaseUser.uid,
              email: firebaseUser.email,
              name: firebaseUser.displayName || 'User',
              role: ROLES.CITIZEN,
              verified: true,
            }
          );
        } else {
          setCurrentUser(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Sandbox / Local Mode
      const activeId = getCurrentMockUserId();
      const user = getMockUsers().find((u) => u.id === activeId) || getMockUsers()[0];
      setCurrentUser(user);
      setLoading(false);

      const unsubMock = subscribeToMockUpdates((event) => {
        if (event.type === 'AUTH_CHANGED' || event.type === 'USERS_UPDATED') {
          const updatedUsers = getMockUsers();
          setDemoAccounts(updatedUsers);
          const currentId = getCurrentMockUserId();
          const found = updatedUsers.find((u) => u.id === currentId);
          if (found) setCurrentUser(found);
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

  const switchDemoUser = (userId) => {
    setCurrentMockUserId(userId);
    const users = getMockUsers();
    const found = users.find((u) => u.id === userId);
    if (found) setCurrentUser(found);
  };

  const value = {
    currentUser,
    loading,
    demoAccounts,
    isFirebaseConfigured,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    resetPassword,
    updateProfile: handleUpdateProfile,
    switchDemoUser,
    role: currentUser?.role || ROLES.CITIZEN,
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
