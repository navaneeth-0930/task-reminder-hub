# Keep WebView JavaScript bridge methods from being stripped or obfuscated by R8/ProGuard.
-keepclassmembers class in.hub.bridge.WebAppBridge {
    @android.webkit.JavascriptInterface <methods>;
}
