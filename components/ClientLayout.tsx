'use client';

import { useEffect } from 'react';
import { PushNotifications } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';

const initializePush = async () => {
  // Push notifications geçici olarak devre dışı
  console.log('Push notifications geçici olarak devre dışı bırakıldı');
  return;

  // Web platformunda push notifications çalışmaz, atla
  if (Capacitor.getPlatform() === 'web') {
    console.log('Push notifications web platformunda desteklenmez');
    return;
  }

  try {
    // Request permission to use push notifications
    let permStatus = await PushNotifications.checkPermissions();

    if (permStatus.receive === 'prompt') {
      permStatus = await PushNotifications.requestPermissions();
    }

    if (permStatus.receive !== 'granted') {
      throw new Error('User denied permissions!');
    }

    // Register with Apple / Google to receive push via APNS/FCM
    await PushNotifications.register();

    // Add some event listeners
    PushNotifications.addListener('registration', (token) => {
      console.log('Push registration success, token: ' + token.value);
    });

    PushNotifications.addListener('registrationError', (error) => {
      console.error('Error on registration: ' + JSON.stringify(error));
    });

    PushNotifications.addListener('pushNotificationReceived', (notification) => {
      console.log('Push received: ' + JSON.stringify(notification));
    });

    PushNotifications.addListener('pushNotificationActionPerformed', (notification) => {
      console.log('Push action performed: ' + JSON.stringify(notification));
    });
  } catch (error) {
    console.error('Push notifications initialization error:', error);
  }
};

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    try {
      initializePush();
    } catch (error) {
      console.error('Push notifications başlatma hatası:', error);
    }
  }, []);

  return <>{children}</>;
}
