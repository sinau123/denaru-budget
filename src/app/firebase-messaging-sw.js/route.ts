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
      console.log("[firebase-messaging-sw.js] Background message:", payload);

      const notificationTitle =
        payload.data?.title || "New notification";

      const notificationOptions = {
        body: payload.data?.body || "",
        icon: "/icons/icon-192.png",
        data: {
          url: payload.data?.url || "/",
        },
      };

      return self.registration.showNotification(
        notificationTitle,
        notificationOptions
      );
    });

    self.addEventListener("notificationclick", (event) => {
    event.notification.close();

    const targetUrl = new URL(
      event.notification.data?.url || "/",
      self.location.origin
    ).href;

    event.waitUntil(
      (async () => {
        const windowClients = await clients.matchAll({
          type: "window",
          includeUncontrolled: true,
        });

        // Find an existing tab from the same origin
        for (const client of windowClients) {
          if (new URL(client.url).origin === self.location.origin) {
            await client.focus();

            // Navigate the existing tab if necessary
            if (client.url !== targetUrl && "navigate" in client) {
              await client.navigate(targetUrl);
            }

            return;
          }
        }

        // No existing tab found
        await clients.openWindow(targetUrl);
      })()
    );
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
