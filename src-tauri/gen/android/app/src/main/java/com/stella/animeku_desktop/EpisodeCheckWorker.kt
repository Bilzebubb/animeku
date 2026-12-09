package com.stella.animeku_desktop

import android.Manifest
import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.pm.PackageManager
import android.net.Uri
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
import org.json.JSONArray
import org.json.JSONObject
import org.jsoup.Jsoup
import java.io.File
import java.net.URLEncoder
import java.util.concurrent.TimeUnit

// Pemeriksa episode baru anime favorit dan chapter baru komik favorit di latar belakang, juga saat aplikasi tertutup.
// Daftar favorit ditulis aplikasi ke watchlist.json (perintah save_watchlist di lib.rs, dari
// useNewEpisodeNotifications.ts); jumlah yang sudah dinotifikasi dicatat di notified.json milik worker ini
// (kunci komik diberi awalan "manga:" supaya tidak bertabrakan dengan id anime).
class EpisodeCheckWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
  override fun doWork(): Result {
    val dir = applicationContext.dataDir
    val watchlist = runCatching { JSONObject(File(dir, "watchlist.json").readText()) }.getOrNull()
      ?: return Result.success()
    // Domain terbaru dari sources.json (sama dengan sources.ts), supaya pindah domain tidak menunggu aplikasi dibuka.
    val sources = runCatching {
      JSONObject(Jsoup.connect(SOURCES_URL).ignoreContentType(true).timeout(20_000).execute().body())
    }.onFailure { Log.w(TAG, "sources.json gagal dimuat (${it.message})") }.getOrNull()
    val notifiedFile = File(dir, "notified.json")
    val previous = runCatching { JSONObject(notifiedFile.readText()) }.getOrDefault(JSONObject())
    // Hanya favorit yang masih ada yang disimpan lagi.
    val next = JSONObject()

    domain(sources, "otakudesu", watchlist.optString("baseUrl"))?.let { baseUrl ->
      check(watchlist.optJSONArray("favorites"), "animeId", "seenEpisodeCount", "", "episode", "/anime/", previous, next) {
        episodeCount(baseUrl, it)
      }
    }
    domain(sources, "komiku", watchlist.optString("komikuBaseUrl"))?.let { baseUrl ->
      check(watchlist.optJSONArray("mangaFavorites"), "mangaId", "seenChapterCount", "manga:", "chapter", "/manga/", previous, next) {
        chapterCount(baseUrl, it)
      }
    }
    notifiedFile.writeText(next.toString())
    return Result.success()
  }

  // Satu jenis favorit: bandingkan jumlah sekarang dengan yang tercatat, kirim notifikasi kalau bertambah.
  private fun check(
    favorites: JSONArray?,
    idKey: String,
    seenKey: String,
    prefix: String,
    unit: String,
    pagePrefix: String,
    previous: JSONObject,
    next: JSONObject,
    countOf: (String) -> Int,
  ) {
    if (favorites == null) return
    for (i in 0 until favorites.length()) {
      val favorite = favorites.optJSONObject(i) ?: continue
      val id = favorite.optString(idKey)
      if (id.isEmpty()) continue
      val key = prefix + id
      // Titik awal: yang terakhir dinotifikasi, atau jumlah saat terakhir dilihat di aplikasi.
      val known: Int? = when {
        previous.has(key) -> previous.getInt(key)
        favorite.isNull(seenKey) -> null
        else -> favorite.optInt(seenKey)
      }
      // Gagal dimuat atau halaman tidak terbaca (0): jangan ubah catatan.
      val count = runCatching { countOf(id) }
        .onFailure { Log.w(TAG, "$key: gagal dimuat (${it.message})") }
        .getOrNull()
      Log.i(TAG, "$key: $count $unit, tercatat $known")
      if (count == null || count == 0) {
        known?.let { next.put(key, it) }
        continue
      }
      if (known != null && count > known) notify(key, favorite.optString("title", id), "${count - known} $unit baru sudah rilis", pagePrefix + Uri.encode(id))
      next.put(key, maxOf(count, known ?: 0))
    }
  }

  // Domain dari sources.json, atau yang terakhir dipakai aplikasi kalau sources.json gagal dimuat.
  private fun domain(sources: JSONObject?, key: String, fallback: String): String? {
    val fromSources = sources?.optString(key)?.let { value ->
      runCatching { java.net.URL(value) }.getOrNull()
        ?.takeIf { it.protocol == "https" && it.host.isNotEmpty() }
        ?.let { "https://${it.authority}" }
    }
    return fromSources ?: fallback.takeIf { it.startsWith("https://") }
  }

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

  // Sama dengan parseMangaDetail di komiku.ts: baris chapter di #Daftar_Chapter.
  private fun chapterCount(baseUrl: String, mangaId: String): Int =
    Jsoup.connect("$baseUrl/manga/${URLEncoder.encode(mangaId, "UTF-8")}/")
      .userAgent(USER_AGENT)
      .timeout(20_000)
      .get()
      .select("#Daftar_Chapter tr td.judulseries a")
      .size

  // Izin sudah dicek di awal fungsi.
  @SuppressLint("MissingPermission")
  // path: halaman yang dibuka saat notifikasi diketuk (dibaca MainActivity).
  private fun notify(key: String, title: String, text: String, path: String) {
    val context = applicationContext
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
      ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
    ) return
    val manager = NotificationManagerCompat.from(context)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
      manager.createNotificationChannel(NotificationChannel(CHANNEL, "Episode dan chapter baru", NotificationManager.IMPORTANCE_DEFAULT))
    val open = context.packageManager.getLaunchIntentForPackage(context.packageName)
      ?.putExtra(MainActivity.EXTRA_PATH, path)
    // requestCode per favorit: kalau sama, notifikasi lain ikut membuka halaman yang terakhir.
    val tap = PendingIntent.getActivity(
      context,
      key.hashCode(),
      open,
      PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )
    manager.notify(
      key.hashCode(),
      NotificationCompat.Builder(context, CHANNEL)
        .setSmallIcon(R.mipmap.ic_launcher_foreground)
        .setContentTitle(title)
        .setContentText(text)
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
