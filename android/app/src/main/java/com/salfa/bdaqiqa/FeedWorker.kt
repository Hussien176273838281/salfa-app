package com.salfa.bdaqiqa

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import androidx.work.*
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.TimeUnit

/** Checks for new posts / urgent news every 15 minutes and shows notifications. No server needed. */
class FeedWorker(ctx: Context, p: WorkerParameters) : CoroutineWorker(ctx, p) {

    companion object {
        private const val RAW = "https://raw.githubusercontent.com/Hussien176273838281/salfa-app"
        fun schedule(c: Context) {
            val net = Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()
            val wm = WorkManager.getInstance(c)
            wm.enqueueUniquePeriodicWork("feed", ExistingPeriodicWorkPolicy.KEEP,
                PeriodicWorkRequestBuilder<FeedWorker>(15, TimeUnit.MINUTES).setConstraints(net).build())
            wm.enqueueUniqueWork("feed-now", ExistingWorkPolicy.REPLACE,
                OneTimeWorkRequestBuilder<FeedWorker>().setConstraints(net).build())
        }
    }

    private fun get(url: String): ByteArray? = try {
        val c = URL(url).openConnection() as HttpURLConnection
        c.connectTimeout = 12000; c.readTimeout = 15000; c.useCaches = false
        if (c.responseCode == 200) c.inputStream.use { it.readBytes() } else null
    } catch (_: Exception) { null }

    private fun bmp(url: String?): Bitmap? = url?.let { get(it) }?.let { BitmapFactory.decodeByteArray(it, 0, it.size) }

    override suspend fun doWork(): Result {
        val c = applicationContext
        val prefs = Store.prefs(c)
        Notify.createChannels(c)
        checkPosts(c, prefs)
        if (prefs.optBoolean("n_urgent")) checkUrgent(c)
        return Result.success()
    }

    private fun checkPosts(c: Context, prefs: JSONObject) {
        val body = get("$RAW/main/site/posts.json?t=${System.currentTimeMillis()}") ?: return
        val arr = try { JSONArray(String(body)) } catch (_: Exception) { return }
        val last = Store.lastPost(c)
        var newest = last
        val fresh = mutableListOf<JSONObject>()
        for (i in 0 until arr.length()) {
            val p = arr.optJSONObject(i) ?: continue
            val t = Store.epoch(p.optString("ts"))
            if (t > newest) newest = t
            if (last > 0 && t > last) fresh += p
        }
        Store.setLastPost(c, newest)
        if (last == 0L) return   // first run: just remember where we are
        fresh.sortBy { Store.epoch(it.optString("ts")) }
        fresh.takeLast(3).forEach { p ->
            val acc = p.optString("a", "salfa")
            if (!prefs.optBoolean("n_$acc", true)) return@forEach
            val sc = p.optString("sc")
            val cap = p.optString("cap").lines().map { it.trim() }.firstOrNull { it.replace(Regex("[#\\p{So}\\s]"), "").length > 1 } ?: "سالفة جديدة"
            val sidk = acc == "sidk"
            val pic = bmp("$RAW/main/site/thumbs/$sc.jpg") ?: bmp(p.optString("th").ifBlank { null })
            Notify.post(c, sc.hashCode(), Notify.CH_POSTS,
                if (sidk) "صدك لو جذب؟ · جديد" else "السالفة بدقيقة · جديد",
                cap, sc, null, pic, Color.parseColor(if (sidk) "#7A35D6" else "#FF6A00"))
        }
    }

    private fun checkUrgent(c: Context) {
        val body = get("$RAW/live-data/breaking.json?t=${System.currentTimeMillis()}") ?: return
        val items = try { JSONObject(String(body)).optJSONArray("items") } catch (_: Exception) { null } ?: return
        val seen = Store.seenNews(c)
        val first = seen.isEmpty()
        val now = System.currentTimeMillis()
        var shown = 0
        for (i in 0 until items.length()) {
            val x = items.optJSONObject(i) ?: continue
            val id = x.optString("id")
            if (id.isEmpty() || !seen.add(id)) continue
            if (first || !x.optBoolean("urgent")) continue
            if (now - Store.epoch(x.optString("ts")) > 45 * 60_000) continue
            if (shown++ >= 2) continue
            Notify.post(c, id.hashCode(), Notify.CH_URGENT, "عاجل · ${x.optString("src")}",
                x.optString("tr").ifBlank { x.optString("t") }, null, x.optString("link"), null, Color.parseColor("#E11D2A"))
        }
        Store.setSeenNews(c, seen)
    }
}
