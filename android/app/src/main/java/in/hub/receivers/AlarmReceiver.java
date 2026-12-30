package in.hub.receivers;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import in.hub.notifications.AlarmScheduler;
import in.hub.notifications.NotificationHelper;

/**
 * Receives scheduled alarm broadcasts, displays the task notification,
 * and reschedules repeating alarms.
 */
public class AlarmReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        int index = intent.getIntExtra(AlarmScheduler.EXTRA_REMINDER_INDEX, -1);
        if (index >= 0) {
            String title = AlarmScheduler.getReminderTitle(context, index);
            if (title != null) {
                NotificationHelper.show(context, index, title);
            }
        }
        AlarmScheduler.rescheduleAll(context);
    }
}
