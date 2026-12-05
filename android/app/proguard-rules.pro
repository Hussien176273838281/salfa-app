-keep class com.salfa.bdaqiqa.** { *; }

# JS bridge used by the web UI
-keepclassmembers class com.salfa.bdaqiqa.MainActivity$Bridge { @android.webkit.JavascriptInterface <methods>; }
-keepattributes JavascriptInterface
