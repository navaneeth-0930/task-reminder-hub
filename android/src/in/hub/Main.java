package in.hub;
import android.app.*;
import android.content.*;
import android.os.*;
import android.provider.CalendarContract;
import android.webkit.*;
public class Main extends Activity {
  WebView w;
  protected void onCreate(Bundle b){
    super.onCreate(b);
    w=new WebView(this);
    w.getSettings().setJavaScriptEnabled(true);
    w.getSettings().setDomStorageEnabled(true);
    w.setWebChromeClient(new WebChromeClient());
    w.addJavascriptInterface(new Bridge(),"Android");
    w.setFitsSystemWindows(true);
    android.widget.FrameLayout f=new android.widget.FrameLayout(this);
    f.setFitsSystemWindows(true);f.addView(w);setContentView(f);
    w.loadUrl("file:///android_asset/index.html");
  }
  public void onBackPressed(){
    if(w!=null&&w.canGoBack())w.goBack();
    else super.onBackPressed();
  }
  public void onRequestPermissionsResult(int r,String[] p,int[] g){
    if(w!=null)w.evaluateJavascript("window.onPerm&&window.onPerm()",null);
  }
  class Bridge {
    @JavascriptInterface public void sync(String json){Alarm.prefs(Main.this).edit().putString("list",json).commit();Alarm.schedule(Main.this);}
    @JavascriptInterface public boolean enabled(){
      return Build.VERSION.SDK_INT<33||checkSelfPermission("android.permission.POST_NOTIFICATIONS")==0;}
    @JavascriptInterface public void ask(){
      if(enabled()){test();runOnUiThread(new Runnable(){public void run(){if(w!=null)w.evaluateJavascript("window.onPerm&&window.onPerm()",null);}});}
      else requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},1);}
    @JavascriptInterface public void test(){Alarm.show(Main.this,999,"Reminders are on");}
    @JavascriptInterface public void addEvent(String title,String desc,String at,String freq){
      long start;
      try{start=Long.parseLong(at);}catch(Exception e){
        runOnUiThread(new Runnable(){public void run(){android.widget.Toast.makeText(Main.this,"Invalid reminder date",android.widget.Toast.LENGTH_LONG).show();}});
        return;
      }
      Intent i=new Intent(Intent.ACTION_INSERT,CalendarContract.Events.CONTENT_URI)
        .putExtra("title",title).putExtra("description",desc)
        .putExtra("beginTime",start).putExtra("endTime",start+1800000L);
      if(freq!=null&&!freq.equals("Once"))i.putExtra("rrule","FREQ="+freq.toUpperCase());
      try{startActivity(i);}catch(ActivityNotFoundException e){
        runOnUiThread(new Runnable(){public void run(){android.widget.Toast.makeText(Main.this,"No calendar app found",android.widget.Toast.LENGTH_LONG).show();}});}
    }
  }
}
