import { initializeApp, getApps } from 'firebase/app';
import { doc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const hasFirebaseConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let app = null;
let db = null;
let auth = null;
let googleProvider = null;

if (hasFirebaseConfig) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
  db = getFirestore(app);
}

/**
 * Request Web Push permission, obtain the FCM registration token using the
 * VitePWA service worker registration, and save it in Firestore `push_tokens`.
 */
async function registerOwnerPushToken(vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY) {
  if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) {
    return { status: 'unsupported', token: null, message: 'Web Push is not supported in this browser.' };
  }

  const supported = await isSupported().catch(() => false);
  if (!supported || !app || !db) {
    return {
      status: 'unsupported',
      token: null,
      message: 'Firebase Messaging is unsupported here (on iOS, install to Home Screen first).',
    };
  }

  if (!vapidKey) {
    return {
      status: 'missing-vapid',
      token: null,
      message: 'Add VITE_FIREBASE_VAPID_KEY to your .env file from Firebase Cloud Messaging.',
    };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return {
      status: permission,
      token: null,
      message: 'Notification permission was denied. Enable notifications in browser settings.',
    };
  }

  let registration = await navigator.serviceWorker.getRegistration();
  if (!registration && import.meta.env.PROD) {
    registration = await navigator.serviceWorker.register('/sw.js', { type: 'module' });
  }

  const readyRegistration = await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Service worker took too long to activate. Please reload and try again.')), 8000);
    }),
  ]);

  const messaging = getMessaging(app);
  const token = await getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration: readyRegistration,
  });

  if (!token) {
    return {
      status: 'no-token',
      token: null,
      message: 'Could not obtain an FCM token from this browser.',
    };
  }

  await setDoc(
    doc(db, 'push_tokens', token),
    {
      token,
      email: auth?.currentUser?.email || '',
      platform: navigator.userAgent || '',
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  return {
    status: 'granted',
    token,
    message: 'Push notifications enabled for this device!',
  };
}

/**
 * Listen for foreground FCM messages while the dashboard tab is active.
 */
async function subscribeForegroundPush(callback) {
  if (typeof window === 'undefined' || !app) return () => {};
  const supported = await isSupported().catch(() => false);
  if (!supported) return () => {};
  const messaging = getMessaging(app);
  return onMessage(messaging, callback);
}

export {
  app,
  db,
  auth,
  googleProvider,
  hasFirebaseConfig,
  registerOwnerPushToken,
  subscribeForegroundPush,
};
