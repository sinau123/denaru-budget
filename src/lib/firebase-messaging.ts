// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getMessaging, onRegistered, register } from "firebase/messaging";
import { registerDeviceID } from "./api/budget-service";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional



export function init() {
  const firebaseConfig = {
    apiKey: window.APP_RUNTIME_CONFIG.FIREBASE_API_KEY,
    authDomain: window.APP_RUNTIME_CONFIG.FIREBASE_AUTH_DOMAIN,
    projectId: window.APP_RUNTIME_CONFIG.FIREBASE_PROJECT_ID,
    storageBucket: window.APP_RUNTIME_CONFIG.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: window.APP_RUNTIME_CONFIG.FIREBASE_MESSAGING_SENDER_ID,
    appId: window.APP_RUNTIME_CONFIG.FIREBASE_APP_ID,
  };

  // Initialize Firebase

  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  const messaging = getMessaging(app);

  onRegistered(messaging, (installationId) => {
    console.log("Registered installation ID:", installationId);

    // Send the Firebase Installation ID to your app server and update the UI if needed.
    // sendRegistrationToServer(installationId);
    registerDeviceID(installationId)
  });

  register(messaging, {
    vapidKey: window.APP_RUNTIME_CONFIG.FIREBASE_VAPID_KEY,
  });
  
  return messaging
}

export function requestPermission() {
  console.log("Requesting permission...");
  Notification.requestPermission().then((permission) => {
    if (permission === "granted") {
      console.log("Notification permission granted.");
    }
  });
}
