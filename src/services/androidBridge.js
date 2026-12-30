/**
 * Safe wrapper around the native Android WebView JavaScript bridge (`window.Android`).
 */
export const androidBridge = {
  isAvailable() {
    return typeof window !== 'undefined' && Boolean(window.Android);
  },

  areNotificationsEnabled() {
    if (!this.isAvailable()) return false;
    try {
      return Boolean(window.Android.enabled());
    } catch {
      return false;
    }
  },

  requestNotificationPermission() {
    if (!this.isAvailable()) return;
    window.Android.ask();
  },

  sendTestNotification() {
    if (!this.isAvailable()) return;
    window.Android.test();
  },

  syncAlarms(reminders) {
    if (!this.isAvailable()) return;
    window.Android.sync(JSON.stringify(reminders));
  },

  addCalendarEvent({ title, description, timestamp, frequency }) {
    if (!this.isAvailable()) return false;
    window.Android.addEvent(title, description, String(timestamp), frequency);
    return true;
  },
};
