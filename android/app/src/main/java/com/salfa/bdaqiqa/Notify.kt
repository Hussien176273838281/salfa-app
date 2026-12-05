package com.salfa.bdaqiqa

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat

object Notify {
    const val CH_POSTS = "new_posts"
    const val CH_URGENT = "urgent_news"

    fun createChannels(c: Context) {
        if (Build.VERSION.SDK_INT < 26) return
        val nm = c.getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel(CH_POSTS, "منشورات جديدة", NotificationManager.IMPORTANCE_HIGH)
            .apply { description = "إشعار من تنزل سالفة جديدة"; enableLights(true); lightColor = Color.parseColor("#FF6A00") })
        nm.createNotificationChannel(NotificationChannel(CH_URGENT, "أخبار عاجلة", NotificationManager.IMPORTANCE_HIGH)
            .apply { description = "العواجل المهمة بس" })
    }

    fun post(c: Context, id: Int, channel: String, title: String, text: String, sc: String?, link: String?, pic: Bitmap?, color: Int) {
        val open = if (link != null) Intent(Intent.ACTION_VIEW, android.net.Uri.parse(link))
        else Intent(c, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP
            if (sc != null) putExtra("sc", sc)
        }
        val pi = PendingIntent.getActivity(c, id, open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val b = NotificationCompat.Builder(c, channel)
            .setSmallIcon(R.drawable.ic_notification)
            .setColor(color)
            .setContentTitle(title)
            .setContentText(text)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_SOCIAL)
            .setAutoCancel(true)
            .setContentIntent(pi)
        if (pic != null) b.setLargeIcon(pic).setStyle(NotificationCompat.BigPictureStyle().bigPicture(pic).bigLargeIcon(null as Bitmap?).setSummaryText(text))
        else b.setStyle(NotificationCompat.BigTextStyle().bigText(text))
        try { NotificationManagerCompat.from(c).notify(id, b.build()) } catch (_: SecurityException) { }
    }
}
