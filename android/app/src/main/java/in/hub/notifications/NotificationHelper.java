package in.hub.notifications;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import in.hub.MainActivity;
import in.hub.R;

/**
 * Creates the reminder notification channel (API 26+) and posts task reminder notifications.
 */
public final class NotificationHelper {

    private static final String CHANNEL_ID = "task_reminders";

    private NotificationHelper() {
    }

    public static void show(Context context, int notificationId, String title) {
        NotificationManager manager =
                (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) {
            return;
        }

        ensureChannel(context, manager);

        String fallbackBody = context.getString(R.string.notification_default_body);
        String safeTitle = (title != null && !title.isEmpty()) ? title : fallbackBody;

        PendingIntent launchIntent = PendingIntent.getActivity(
                context,
                0,
                new Intent(context, MainActivity.class),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
        );

        Notification.Builder builder = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
                ? new Notification.Builder(context, CHANNEL_ID)
                : new Notification.Builder(context).setDefaults(Notification.DEFAULT_ALL);

        Notification notification = builder
                .setSmallIcon(R.drawable.icon)
                .setContentTitle(safeTitle)
                .setContentText(fallbackBody)
                .setAutoCancel(true)
                .setContentIntent(launchIntent)
                .build();

        manager.notify(notificationId, notification);
    }

    private static void ensureChannel(Context context, NotificationManager manager) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            return;
        }
        NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                context.getString(R.string.notification_channel_name),
                NotificationManager.IMPORTANCE_HIGH
        );
        channel.setDescription(context.getString(R.string.notification_channel_description));
        manager.createNotificationChannel(channel);
    }
}
