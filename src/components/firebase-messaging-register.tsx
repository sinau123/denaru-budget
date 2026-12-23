"use client";
import { onMessage } from "firebase/messaging";

import { init, requestPermission } from "@/lib/firebase-messaging";
import { useEffect } from "react";

export function FirebaseMessagingRegister() {
  useEffect(() => {
    const messaging = init();
    requestPermission();

    if (messaging) {
      const unsubscribe = onMessage(messaging, (payload) => {
        console.log('Message received in foreground: ', payload);
        // You can use a toast library here to show a custom notification
      });
      return () => unsubscribe();
    }
  }, []);


  return null;
}
