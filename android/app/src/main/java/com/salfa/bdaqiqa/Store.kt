package com.salfa.bdaqiqa

import android.content.Context
import org.json.JSONObject
import java.time.OffsetDateTime
import java.time.format.DateTimeFormatter

object Store {
    private fun sp(c: Context) = c.getSharedPreferences("salfa", Context.MODE_PRIVATE)

    fun prefs(c: Context): JSONObject {
        val j = try { JSONObject(sp(c).getString("prefs", "{}") ?: "{}") } catch (_: Exception) { JSONObject() }
        if (!j.has("n_salfa")) j.put("n_salfa", true)
        if (!j.has("n_sidk")) j.put("n_sidk", true)
        if (!j.has("n_urgent")) j.put("n_urgent", false)
        if (!j.has("n_zubda")) j.put("n_zubda", true)
        if (!j.has("lang")) j.put("lang", "ar")
        return j
    }
    fun setPrefs(c: Context, json: String) { sp(c).edit().putString("prefs", json).apply() }

    private val fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss[XXX][XX][X]")
    fun epoch(ts: String): Long = try {
        OffsetDateTime.parse(ts, fmt).toInstant().toEpochMilli()
    } catch (_: Exception) {
        try { OffsetDateTime.parse(ts).toInstant().toEpochMilli() } catch (_: Exception) { 0L }
    }

    fun lastPost(c: Context) = sp(c).getLong("lastPost", 0L)
    fun setLastPost(c: Context, v: Long) { if (v > lastPost(c)) sp(c).edit().putLong("lastPost", v).apply() }
    /** Called by the app: posts up to this time were already seen inside the app. */
    fun markSeen(c: Context, ts: String) = setLastPost(c, epoch(ts))

    fun zubdaNotified(c: Context) = sp(c).getString("zubdaNotified", "") ?: ""
    fun setZubdaNotified(c: Context, d: String) { sp(c).edit().putString("zubdaNotified", d).apply() }

    fun seenNews(c: Context): MutableSet<String> = HashSet(sp(c).getStringSet("seenNews", emptySet()) ?: emptySet())
    fun setSeenNews(c: Context, s: Set<String>) { sp(c).edit().putStringSet("seenNews", s.toList().takeLast(300).toSet()).apply() }
}
