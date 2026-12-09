package com.stella.animeku_desktop

import android.Manifest
import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import org.json.JSONObject
import org.jsoup.Jsoup
import java.io.File
import java.net.URLEncoder
import java.util.concurrent.TimeUnit

// Pemeriksa episode baru anime favorit di latar belakang, juga saat aplikasi tertutup.
// Daftar favorit ditulis aplikasi ke watchlist.json (perintah save_watchlist di lib.rs, dari
// useNewEpisodeNotifications.ts); jumlah episode yang sudah dinotifikasi dicatat di notified.json milik worker ini.
class EpisodeCheckWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
  override fun doWork(): Result {
    val dir = applicationContext.dataDir
    val watchlist = runCatching { JSONObject(File(dir, "watchlist.json").readText()) }.getOrNull()
      ?: return Result.success()
    // Domain terbaru dari sources.json (sama dengan sources.ts), supaya pindah domain tidak menunggu aplikasi dibuka.
    val baseUrl = latestDomain()
      ?: watchlist.optString("baseUrl").takeIf { it.startsWith("https://") }
      ?: return Result.success()
    val favorites = watchlist.optJSONArray("favorites") ?: return Result.success()
    val notifiedFile = File(dir, "notified.json")
    val previous = runCatching { JSONObject(notifiedFile.readText()) }.getOrDefault(JSONObject())
    // Hanya favorit yang masih ada yang disimpan lagi.
    val next = JSONObject()

    for (i in 0 until favorites.length()) {
      val favorite = favorites.optJSONObject(i) ?: continue
      val animeId = favorite.optString("animeId")
      if (animeId.isEmpty()) continue
      // Titik awal: yang terakhir dinotifikasi, atau jumlah episode saat terakhir dilihat di aplikasi.
      val known: Int? = when {
        previous.has(animeId) -> previous.getInt(animeId)
        favorite.isNull("seenEpisodeCount") -> null
        else -> favorite.optInt("seenEpisodeCount")
      }
      // Gagal dimuat atau halaman tidak terbaca (0 episode): jangan ubah catatan.
      val count = runCatching { episodeCount(baseUrl, animeId) }
        .onFailure { Log.w(TAG, "$animeId: gagal dimuat (${it.message})") }
        .getOrNull()
      Log.i(TAG, "$animeId: $count episode, tercatat $known")
      if (count == null || count == 0) {
        known?.let { next.put(animeId, it) }
        continue
      }
      if (known != null && count > known) notify(animeId, favorite.optString("title", animeId), count - known)
      next.put(animeId, maxOf(count, known ?: 0))
    }
    notifiedFile.writeText(next.toString())
    return Result.success()
  }

  private fun latestDomain(): String? = runCatching {
    val body = Jsoup.connect(SOURCES_URL).ignoreContentType(true).timeout(20_000).execute().body()
    val url = java.net.URL(JSONObject(body).getString("otakudesu"))
    if (url.protocol == "https" && url.host.isNotEmpty()) "https://${url.authority}" else null
  }.onFailure { Log.w(TAG, "sources.json gagal dimuat (${it.message})") }.getOrNull()

  // Sama dengan parseAnimeDetail di otakudesu.ts: daftar episode (bukan batch) sesudah `.smokelister`.
  private fun episodeCount(baseUrl: String, animeId: String): Int {
    val doc = Jsoup.connect("$baseUrl/anime/${URLEncoder.encode(animeId, "UTF-8")}/")
      .userAgent(USER_AGENT)
      .timeout(20_000)
      .get()
    val header = doc.select(".smokelister").firstOrNull {
      val label = it.text().lowercase()
      "episode" in label && "batch" !in label
    } ?: return 0
    return header.nextElementSibling()?.select("li a")?.size ?: 0
  }

  // Izin sudah dicek di awal fungsi.
  @SuppressLint("MissingPermission")
  private fun notify(animeId: String, title: String, newCount: Int) {
    val context = applicationContext
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
      ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
    ) return
    val manager = NotificationManagerCompat.from(context)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
      manager.createNotificationChannel(NotificationChannel(CHANNEL, "Episode baru", NotificationManager.IMPORTANCE_DEFAULT))
    val open = context.packageManager.getLaunchIntentForPackage(context.packageName)
    val tap = PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE)
    manager.notify(
      animeId.hashCode(),
      NotificationCompat.Builder(context, CHANNEL)
        .setSmallIcon(R.mipmap.ic_launcher_foreground)
        .setContentTitle(title)
        .setContentText(if (newCount == 1) "1 episode baru sudah rilis" else "$newCount episode baru sudah rilis")
        .setContentIntent(tap)
        .setAutoCancel(true)
        .build(),
    )
  }

  companion object {
    private const val CHANNEL = "episode-baru"
    private const val TAG = "EpisodeCheck"
    private const val SOURCES_URL = "https://raw.githubusercontent.com/FebrielMD/animeku/main/sources.json"
    private const val USER_AGENT =
      "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Mobile Safari/537.36"

    // Dipanggil setiap aplikasi dibuka; KEEP: jadwal yang sudah ada tidak diulang dari awal.
    fun schedule(context: Context) {
      val request = PeriodicWorkRequestBuilder<EpisodeCheckWorker>(30, TimeUnit.MINUTES)
        .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
        .build()
      WorkManager.getInstance(context)
        .enqueueUniquePeriodicWork("episode-check", ExistingPeriodicWorkPolicy.KEEP, request)
    }
  }
}
