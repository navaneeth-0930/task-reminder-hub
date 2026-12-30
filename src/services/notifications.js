import { androidBridge } from './androidBridge';

/**
 * Returns the current notification permission status across Android & Web.
 */
export function getInitialNotificationPermission() {
  if (androidBridge.isAvailable()) {
    return androidBridge.areNotificationsEnabled() ? 'granted' : 'default';
  }
  if (typeof window !== 'undefined' && 'Notification' in window) {
    return window.Notification.permission;
  }
  return 'unsupported';
}

/**
 * Dispatches a notification on Web (or triggers a test notification on Android).
 * Regular Android reminders are scheduled natively via AlarmManager.
 */
export async function showNotification(title, body, tag) {
  if (androidBridge.isAvailable()) {
    if (tag === 'test') {
      androidBridge.sendTestNotification();
    }
    return false;
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (window.Notification.permission !== 'granted') {
    return false;
  }

  const options = { body, tag, icon: './icon-192.png' };
  const registration = await navigator.serviceWorker?.getRegistration();
  if (registration) {
    await registration.showNotification(title, options);
  } else {
    new window.Notification(title, options);
  }
  return true;
}

/**
 * Requests notification permission and sends a test alert if granted.
 */
export async function requestAndTestNotifications() {
  if (androidBridge.isAvailable()) {
    androidBridge.requestNotificationPermission();
    return null;
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }

  const permission = await window.Notification.requestPermission();
  if (permission === 'granted') {
    await showNotification(
      'Reminders are on',
      'This is a test notification',
      'test'
    );
  }
  return permission;
}
