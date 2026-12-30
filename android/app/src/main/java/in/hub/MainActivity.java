package in.hub;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;

import in.hub.bridge.WebAppBridge;

/**
 * Hosts the single-file Task & Reminder Hub web bundle inside a native Android WebView
 * and coordinates runtime notification permissions and back-stack navigation.
 */
public class MainActivity extends Activity {

    public static final int REQUEST_POST_NOTIFICATIONS = 1;
    private static final String ENTRY_ASSET_URL = "file:///android_asset/index.html";
    private static final String JS_BRIDGE_NAME = "Android";

    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        webView = createConfiguredWebView();

        FrameLayout container = new FrameLayout(this);
        container.setFitsSystemWindows(true);
        container.addView(webView);
        setContentView(container);

        webView.loadUrl(ENTRY_ASSET_URL);
    }

    private WebView createConfiguredWebView() {
        WebView view = new WebView(this);
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);

        view.setWebChromeClient(new WebChromeClient());
        view.addJavascriptInterface(new WebAppBridge(this), JS_BRIDGE_NAME);
        view.setFitsSystemWindows(true);
        return view;
    }

    public boolean areNotificationsEnabled() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            return true;
        }
        return checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                == PackageManager.PERMISSION_GRANTED;
    }

    public void requestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            requestPermissions(
                    new String[]{Manifest.permission.POST_NOTIFICATIONS},
                    REQUEST_POST_NOTIFICATIONS
            );
        }
    }

    public void notifyPermissionStateChanged() {
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript("window.onPerm && window.onPerm()", null);
            }
        });
    }

    @Override
    public void onRequestPermissionsResult(
            int requestCode,
            String[] permissions,
            int[] grantResults
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQUEST_POST_NOTIFICATIONS) {
            notifyPermissionStateChanged();
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
