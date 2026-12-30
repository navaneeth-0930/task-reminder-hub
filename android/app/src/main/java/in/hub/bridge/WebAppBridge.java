package in.hub.bridge;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.provider.CalendarContract;
import android.webkit.JavascriptInterface;
import android.widget.Toast;

import in.hub.MainActivity;
import in.hub.R;
import in.hub.notifications.AlarmScheduler;
import in.hub.notifications.NotificationHelper;

/**
 * Exposes native Android capabilities (exact alarms, notifications, calendar intents)
 * to the embedded WebView application via {@code window.Android}.
 */
public class WebAppBridge {

    private static final int TEST_NOTIFICATION_ID = 999;
    private static final long DEFAULT_EVENT_DURATION_MS = 30L * 60L * 1000L;

    private final MainActivity activity;

    public WebAppBridge(MainActivity activity) {
        this.activity = activity;
    }

    @JavascriptInterface
    public void sync(String json) {
        AlarmScheduler.saveAndReschedule(activity, json);
    }

    @JavascriptInterface
    public boolean enabled() {
        return activity.areNotificationsEnabled();
    }

    @JavascriptInterface
    public void ask() {
        if (activity.areNotificationsEnabled()) {
            test();
            activity.notifyPermissionStateChanged();
        } else {
            activity.requestNotificationPermission();
        }
    }

    @JavascriptInterface
    public void test() {
        NotificationHelper.show(activity, TEST_NOTIFICATION_ID, "Reminders are on");
    }

    @JavascriptInterface
    public void addEvent(String title, String description, String startTimeMs, String frequency) {
        final long start;
        try {
            start = Long.parseLong(startTimeMs);
        } catch (NumberFormatException e) {
            showToast(R.string.toast_invalid_date);
            return;
        }

        Intent intent = new Intent(Intent.ACTION_INSERT, CalendarContract.Events.CONTENT_URI)
                .putExtra(CalendarContract.Events.TITLE, title)
                .putExtra(CalendarContract.Events.DESCRIPTION, description)
                .putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, start)
                .putExtra(CalendarContract.EXTRA_EVENT_END_TIME, start + DEFAULT_EVENT_DURATION_MS);

        if (frequency != null && !"Once".equals(frequency)) {
            intent.putExtra(CalendarContract.Events.RRULE, "FREQ=" + frequency.toUpperCase());
        }

        try {
            activity.startActivity(intent);
        } catch (ActivityNotFoundException e) {
            showToast(R.string.toast_no_calendar_app);
        }
    }

    private void showToast(int stringResId) {
        activity.runOnUiThread(() ->
                Toast.makeText(activity, stringResId, Toast.LENGTH_LONG).show()
        );
    }
}
