package in.hub;
import android.app.*;
import android.content.*;
import android.os.Build;
import org.json.*;
public class Alarm extends BroadcastReceiver {
  static SharedPreferences prefs(Context c){return c.getSharedPreferences("hub",0);}
  static PendingIntent pi(Context c,int i){
    return PendingIntent.getBroadcast(c,i,new Intent(c,Alarm.class).putExtra("i",i),0x04000000|PendingIntent.FLAG_UPDATE_CURRENT);}
  static long step(String f){return f.equals("Daily")?86400000L:f.equals("Weekly")?604800000L:0;}
  static void schedule(Context c){
    AlarmManager am=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
    for(int i=0;i<200;i++)am.cancel(pi(c,i));
    try{JSONArray a=new JSONArray(prefs(c).getString("list","[]"));
      long now=System.currentTimeMillis();
      for(int i=0;i<a.length()&&i<200;i++){JSONObject o=a.getJSONObject(i);
        long at=o.getLong("at"),s=step(o.getString("freq"));
        if(at<=now){if(s==0)continue;at+=((now-at)/s+1)*s;}
        try{am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,pi(c,i));}
        catch(SecurityException e){am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,pi(c,i));}
      }
    }catch(JSONException e){}
  }
  static void show(Context c,int id,String title){
    NotificationManager nm=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
    Notification.Builder b=new Notification.Builder(c).setSmallIcon(R.drawable.icon).setContentTitle(title)
      .setContentText("Task reminder").setAutoCancel(true).setDefaults(Notification.DEFAULT_ALL)
      .setContentIntent(PendingIntent.getActivity(c,0,new Intent(c,Main.class),0x04000000));
    if(Build.VERSION.SDK_INT>=26)try{
      Class<?> ch=Class.forName("android.app.NotificationChannel");
      Object o=ch.getConstructor(String.class,CharSequence.class,int.class).newInstance("r","Reminders",4);
      NotificationManager.class.getMethod("createNotificationChannel",ch).invoke(nm,o);
      Notification.Builder.class.getMethod("setChannelId",String.class).invoke(b,"r");
    }catch(Exception e){}
    nm.notify(id,b.build());
  }
  public void onReceive(Context c,Intent in){
    int i=in.getIntExtra("i",0);
    try{show(c,i,new JSONArray(prefs(c).getString("list","[]")).getJSONObject(i).getString("title"));}catch(JSONException e){}
    schedule(c);
  }
}
