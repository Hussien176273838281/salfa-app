package com.salfa.bdaqiqa

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.HapticFeedbackConstants
import android.webkit.*
import android.widget.FrameLayout
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import com.google.firebase.FirebaseApp
import com.google.firebase.messaging.FirebaseMessaging
import org.json.JSONObject

class MainActivity : AppCompatActivity() {

    private lateinit var web: WebView
    private var pendingSc: String? = null
    private val askNotif = registerForActivityResult(ActivityResultContracts.RequestPermission()) { }

    private val loader by lazy {
        WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.parseColor("#0A0A0C")
        window.navigationBarColor = Color.parseColor("#0A0A0C")

        val root = FrameLayout(this).apply { setBackgroundColor(Color.parseColor("#0A0A0C")) }
        web = WebView(this).apply { setBackgroundColor(Color.parseColor("#0A0A0C")) }
        root.addView(web, FrameLayout.LayoutParams(-1, -1))
        setContentView(root)
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val b = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(b.left, b.top, b.right, b.bottom); insets
        }

        with(web.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            textZoom = 100
            userAgentString = "$userAgentString SalfaApp/${BuildConfig.VERSION_NAME}"
        }
        web.addJavascriptInterface(Bridge(), "SalfaNative")
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, req: WebResourceRequest) =
                loader.shouldInterceptRequest(req.url)

            override fun shouldOverrideUrlLoading(view: WebView, req: WebResourceRequest): Boolean {
                if (req.url.host == "appassets.androidplatform.net") return false
                openExternal(req.url.toString()); return true
            }
        }
        web.webChromeClient = WebChromeClient()

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                web.evaluateJavascript("window.SalfaApp&&SalfaApp.back()") { r ->
                    if (r != "true") finish()
                }
            }
        })

        pendingSc = intent?.getStringExtra("sc")
        web.loadUrl("https://appassets.androidplatform.net/assets/www/index.html")

        Notify.createChannels(this)
        FeedWorker.schedule(this)
        if (FirebaseApp.getApps(this).isNotEmpty()) {
            try { FirebaseMessaging.getInstance().subscribeToTopic(PushService.TOPIC) } catch (_: Exception) {}
        }
        askNotificationPermission()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        intent.getStringExtra("sc")?.let { sc ->
            web.evaluateJavascript("window.SalfaApp&&SalfaApp.openPost(${JSONObject.quote(sc)})", null)
        }
    }

    private fun askNotificationPermission() {
        if (Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) askNotif.launch(Manifest.permission.POST_NOTIFICATIONS)
    }

    private fun openExternal(url: String) {
        try {
            val uri = Uri.parse(url)
            val i = Intent(Intent.ACTION_VIEW, uri)
            if (uri.host?.contains("instagram.com") == true) {
                i.setPackage("com.instagram.android")
                try { startActivity(i); return } catch (_: Exception) { i.setPackage(null) }
            }
            startActivity(i)
        } catch (_: Exception) { }
    }

    inner class Bridge {
        @JavascriptInterface fun open(url: String) = runOnUiThread { openExternal(url) }
        @JavascriptInterface fun share(text: String) = runOnUiThread {
            startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"; putExtra(Intent.EXTRA_TEXT, text)
            }, "شارك"))
        }
        @JavascriptInterface fun haptic() = runOnUiThread { web.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP) }
        @JavascriptInterface fun version(): String = BuildConfig.VERSION_NAME
        @JavascriptInterface fun getPrefs(): String = Store.prefs(this@MainActivity).toString()
        @JavascriptInterface fun setPrefs(json: String) { Store.setPrefs(this@MainActivity, json) }
        @JavascriptInterface fun requestNotif() = runOnUiThread { askNotificationPermission() }
        @JavascriptInterface fun markSeen(ts: String) { Store.markSeen(this@MainActivity, ts) }
        @JavascriptInterface fun pendingPost(): String? { val s = pendingSc; pendingSc = null; return s }
    }
}
