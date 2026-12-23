import { connection, NextResponse } from "next/server";

export async function GET() {
  // Defer execution to request time so Docker runtime env vars are read dynamically
  await connection();

  const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };

  const firebaseVersion = "13.5.0";

  const swContent = `
    importScripts("https://www.gstatic.com/firebasejs/${firebaseVersion}/firebase-app-compat.js");
    importScripts("https://www.gstatic.com/firebasejs/${firebaseVersion}/firebase-messaging-compat.js");

    firebase.initializeApp(${JSON.stringify(firebaseConfig)});

    const messaging = firebase.messaging();

    messaging.onBackgroundMessage((payload) => {
      const title = payload.data?.title ?? "New Notification";
      const options = {
        body: payload.data?.body,
        data: payload.data,
        icon: "/icons/icon-512.png",
      };

      self.registration.showNotification(title, options);
    });
  `;

  return new NextResponse(swContent, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Service-Worker-Allowed": "/",
    },
  });
}
