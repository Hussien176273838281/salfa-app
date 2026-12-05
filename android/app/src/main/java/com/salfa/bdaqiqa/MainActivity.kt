package com.salfa.bdaqiqa

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.media.AudioManager
import android.util.Base64
import android.view.HapticFeedbackConstants
import androidx.core.content.FileProvider
import androidx.core.view.WindowInsetsControllerCompat
import androidx.core.app.NotificationManagerCompat
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread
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
        window.statusBarColor = Color.parseColor("#09090B")
        window.navigationBarColor = Color.parseColor("#09090B")

        val root = FrameLayout(this).apply { setBackgroundColor(Color.parseColor("#09090B")) }
        web = WebView(this).apply { setBackgroundColor(Color.parseColor("#09090B")) }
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

    private fun js(code: String) = runOnUiThread { web.evaluateJavascript(code, null) }

    inner class Bridge {
        @JavascriptInterface fun open(url: String) = runOnUiThread { openExternal(url) }
        @JavascriptInterface fun share(text: String) = runOnUiThread {
            startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"; putExtra(Intent.EXTRA_TEXT, text)
            }, null))
        }
        @JavascriptInterface fun shareImage(b64: String, text: String) {
            thread {
                try {
                    val dir = File(cacheDir, "share").apply { mkdirs() }
                    val f = File(dir, "salfa.jpg"); f.writeBytes(Base64.decode(b64, Base64.DEFAULT))
                    val uri = FileProvider.getUriForFile(this@MainActivity, "$packageName.files", f)
                    runOnUiThread {
                        startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply {
                            type = "image/jpeg"; putExtra(Intent.EXTRA_STREAM, uri); putExtra(Intent.EXTRA_TEXT, text)
                            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        }, null))
                    }
                } catch (_: Exception) { share(text) }
            }
        }
        @JavascriptInterface fun haptic() = runOnUiThread { web.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP) }
        @JavascriptInterface fun version(): String = BuildConfig.VERSION_NAME
        @JavascriptInterface fun getPrefs(): String = Store.prefs(this@MainActivity).toString()
        @JavascriptInterface fun setPrefs(json: String) { Store.setPrefs(this@MainActivity, json) }
        @JavascriptInterface fun requestNotif() = runOnUiThread { askNotificationPermission() }
        @JavascriptInterface fun notifEnabled(): Boolean = NotificationManagerCompat.from(this@MainActivity).areNotificationsEnabled()
        @JavascriptInterface fun markSeen(ts: String) { Store.markSeen(this@MainActivity, ts) }
        @JavascriptInterface fun pendingPost(): String? { val s = pendingSc; pendingSc = null; return s }
        @JavascriptInterface fun isSilent(): Boolean =
            (getSystemService(AUDIO_SERVICE) as AudioManager).ringerMode != AudioManager.RINGER_MODE_NORMAL
        @JavascriptInterface fun setTheme(light: Boolean) = runOnUiThread {
            val c = Color.parseColor(if (light) "#F4F4F6" else "#09090B")
            window.statusBarColor = c; window.navigationBarColor = c
            (web.parent as? android.view.View)?.setBackgroundColor(c)
            WindowInsetsControllerCompat(window, window.decorView).apply {
                isAppearanceLightStatusBars = light; isAppearanceLightNavigationBars = light
            }
        }
        @JavascriptInterface fun http(id: String, url: String, body: String) {
            thread {
                var ok = false; var out = ""
                try {
                    val c = URL(url).openConnection() as HttpURLConnection
                    c.connectTimeout = 15000; c.readTimeout = 60000
                    if (body.isNotEmpty()) {
                        c.requestMethod = "POST"; c.doOutput = true
                        c.setRequestProperty("Content-Type", "application/json")
                        c.outputStream.use { it.write(body.toByteArray()) }
                    }
                    ok = c.responseCode in 200..299
                    out = (if (ok) c.inputStream else c.errorStream)?.use { String(it.readBytes()) } ?: ""
                } catch (e: Exception) { out = e.toString() }
                js("window.SalfaApp&&SalfaApp._http(${JSONObject.quote(id)},$ok,${JSONObject.quote(out)})")
            }
        }
    }
}
