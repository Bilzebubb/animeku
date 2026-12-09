package com.stella.animeku_desktop

import android.content.pm.ActivityInfo
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.webkit.ConsoleMessage
import android.webkit.GeolocationPermissions
import android.webkit.JsPromptResult
import android.webkit.JsResult
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.widget.FrameLayout
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : TauriActivity() {
  private var fullscreenView: View? = null
  private var fullscreenCallback: WebChromeClient.CustomViewCallback? = null
  private var orientationBeforeFullscreen = Configuration.ORIENTATION_PORTRAIT

  // Tombol kembali saat layar penuh: keluar dari layar penuh, bukan pindah halaman.
  private val exitFullscreenOnBack = object : OnBackPressedCallback(false) {
    override fun handleOnBackPressed() = exitFullscreen()
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
    EpisodeCheckWorker.schedule(this)
  }

  override fun onWebViewCreate(webView: WebView) {
    onBackPressedDispatcher.addCallback(this, exitFullscreenOnBack)
    // wry memasang WebChromeClient-nya setelah hook ini dan langsung menolak layar penuh video;
    // tunggu satu giliran lalu bungkus dengan klien yang mendukung layar penuh.
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      webView.post { webView.webChromeClient = FullscreenChromeClient(webView.webChromeClient) }
    }
  }

  private fun enterFullscreen(view: View, callback: WebChromeClient.CustomViewCallback) {
    if (fullscreenView != null) return callback.onCustomViewHidden()
    fullscreenView = view
    fullscreenCallback = callback
    orientationBeforeFullscreen = resources.configuration.orientation
    view.setBackgroundColor(Color.BLACK)
    (window.decorView as FrameLayout).addView(
      view,
      FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT),
    )
    WindowCompat.getInsetsController(window, window.decorView).apply {
      hide(WindowInsetsCompat.Type.systemBars())
      systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    }
    requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
    exitFullscreenOnBack.isEnabled = true
  }

  private fun exitFullscreen() {
    val view = fullscreenView ?: return
    (window.decorView as FrameLayout).removeView(view)
    WindowCompat.getInsetsController(window, window.decorView).show(WindowInsetsCompat.Type.systemBars())
    // Kembali ke orientasi sebelum layar penuh (ponsel diletakkan datar tidak memicu sensor),
    // lalu serahkan lagi ke sensor.
    requestedOrientation =
      if (orientationBeforeFullscreen == Configuration.ORIENTATION_LANDSCAPE) ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
      else ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT
    window.decorView.postDelayed({
      if (fullscreenView == null) requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
    }, 2000)
    exitFullscreenOnBack.isEnabled = false
    fullscreenView = null
    fullscreenCallback?.onCustomViewHidden()
    fullscreenCallback = null
  }

  // Meneruskan semua yang ditangani wry ke klien aslinya; hanya layar penuh yang diganti.
  private inner class FullscreenChromeClient(private val base: WebChromeClient?) : WebChromeClient() {
    override fun onShowCustomView(view: View, callback: CustomViewCallback) = enterFullscreen(view, callback)
    override fun onHideCustomView() = exitFullscreen()

    override fun onPermissionRequest(request: PermissionRequest) =
      base?.onPermissionRequest(request) ?: request.deny()
    override fun getDefaultVideoPoster(): Bitmap? = base?.defaultVideoPoster
    override fun onJsAlert(view: WebView, url: String, message: String, result: JsResult) =
      base?.onJsAlert(view, url, message, result) ?: false
    override fun onJsConfirm(view: WebView, url: String, message: String, result: JsResult) =
      base?.onJsConfirm(view, url, message, result) ?: false
    override fun onJsPrompt(view: WebView, url: String, message: String, defaultValue: String?, result: JsPromptResult) =
      base?.onJsPrompt(view, url, message, defaultValue, result) ?: false
    override fun onGeolocationPermissionsShowPrompt(origin: String, callback: GeolocationPermissions.Callback) {
      base?.onGeolocationPermissionsShowPrompt(origin, callback)
    }
    override fun onShowFileChooser(
      webView: WebView,
      filePathCallback: ValueCallback<Array<Uri>>,
      fileChooserParams: FileChooserParams,
    ) = base?.onShowFileChooser(webView, filePathCallback, fileChooserParams) ?: false
    override fun onConsoleMessage(consoleMessage: ConsoleMessage) =
      base?.onConsoleMessage(consoleMessage) ?: false
    override fun onReceivedTitle(view: WebView, title: String?) {
      base?.onReceivedTitle(view, title)
    }
  }
}
