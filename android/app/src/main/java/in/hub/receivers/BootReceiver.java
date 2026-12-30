package in.hub.receivers;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import in.hub.notifications.AlarmScheduler;

/**
 * Restores scheduled task reminders after device reboot or app updates.
 */
public class BootReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        AlarmScheduler.rescheduleAll(context);
    }
}
