package in.hub.notifications;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import in.hub.receivers.AlarmReceiver;

/**
 * Persists reminder schedules in SharedPreferences and manages exact/fallback
 * {@link AlarmManager} registrations.
 */
public final class AlarmScheduler {

    public static final String EXTRA_REMINDER_INDEX = "reminder_index";

    private static final String PREFS_NAME = "hub";
    private static final String KEY_REMINDER_LIST = "list";
    private static final int MAX_ALARMS = 200;
    private static final long ONE_DAY_MS = 24L * 60L * 60L * 1000L;
    private static final long ONE_WEEK_MS = 7L * ONE_DAY_MS;

    private AlarmScheduler() {
    }

    public static SharedPreferences getPrefs(Context context) {
        return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static void saveAndReschedule(Context context, String remindersJson) {
        getPrefs(context)
                .edit()
                .putString(KEY_REMINDER_LIST, remindersJson != null ? remindersJson : "[]")
                .commit();
        rescheduleAll(context);
    }

    public static String getReminderTitle(Context context, int index) {
        try {
            JSONArray list = new JSONArray(getPrefs(context).getString(KEY_REMINDER_LIST, "[]"));
            if (index >= 0 && index < list.length()) {
                return list.getJSONObject(index).optString("title", null);
            }
        } catch (JSONException ignored) {
        }
        return null;
    }

    public static void rescheduleAll(Context context) {
        AlarmManager alarmManager =
                (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarmManager == null) {
            return;
        }

        for (int i = 0; i < MAX_ALARMS; i++) {
            alarmManager.cancel(createPendingIntent(context, i));
        }

        try {
            JSONArray list = new JSONArray(getPrefs(context).getString(KEY_REMINDER_LIST, "[]"));
            long now = System.currentTimeMillis();
            int count = Math.min(list.length(), MAX_ALARMS);

            for (int i = 0; i < count; i++) {
                try {
                    JSONObject item = list.getJSONObject(i);
                    if (item.isNull("at")) {
                        continue;
                    }

                    long triggerAt = item.getLong("at");
                    long stepMs = repeatIntervalMs(item.optString("freq", "Once"));
                    if (triggerAt <= now) {
                        if (stepMs == 0L) {
                            continue;
                        }
                        triggerAt += ((now - triggerAt) / stepMs + 1) * stepMs;
                    }

                    PendingIntent pi = createPendingIntent(context, i);
                    try {
                        alarmManager.setExactAndAllowWhileIdle(
                                AlarmManager.RTC_WAKEUP,
                                triggerAt,
                                pi
                        );
                    } catch (SecurityException e) {
                        alarmManager.setAndAllowWhileIdle(
                                AlarmManager.RTC_WAKEUP,
                                triggerAt,
                                pi
                        );
                    }
                } catch (JSONException ignored) {
                    // Skip malformed item without aborting remaining reminders.
                }
            }
        } catch (JSONException ignored) {
        }
    }

    private static PendingIntent createPendingIntent(Context context, int index) {
        Intent intent = new Intent(context, AlarmReceiver.class)
                .putExtra(EXTRA_REMINDER_INDEX, index);
        return PendingIntent.getBroadcast(
                context,
                index,
                intent,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
        );
    }

    private static long repeatIntervalMs(String frequency) {
        if ("Daily".equals(frequency)) {
            return ONE_DAY_MS;
        }
        if ("Weekly".equals(frequency)) {
            return ONE_WEEK_MS;
        }
        return 0L;
    }
}
