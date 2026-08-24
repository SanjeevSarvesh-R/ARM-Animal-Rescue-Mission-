import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/firebase';
import {
  getMockNotifications,
  markMockNotificationAsRead,
  subscribeToMockUpdates,
} from '../mock/mockStorage';

export function subscribeToUserNotifications(userId, callback) {
  if (!userId) {
    callback([]);
    return () => {};
  }

  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('timestamp', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
  }

  callback(getMockNotifications(userId));
  return subscribeToMockUpdates(() => {
    callback(getMockNotifications(userId));
  });
}

export async function markNotificationAsRead(notifId) {
  if (isFirebaseConfigured && db) {
    const docRef = doc(db, 'notifications', notifId);
    await updateDoc(docRef, { read: true });
    return;
  }
  markMockNotificationAsRead(notifId);
}
