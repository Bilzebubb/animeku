// Notifikasi sistem. Windows: toast dikirim langsung, karena jalur plugin (notify-rust) membuat
// proses keluar sendiri beberapa detik setelah toast ditutup (tauri-plugin-notification 2.8.1).
// path: halaman yang dibuka saat toast diklik (Windows; event "open-path" ke useOpenPath di AppLayout).
#[tauri::command]
fn show_notification<R: tauri::Runtime>(
    app: tauri::AppHandle<R>,
    title: String,
    body: String,
    path: Option<String>,
) -> Result<(), String> {
    #[cfg(windows)]
    {
        use tauri::{Emitter, Manager};
        use tauri_winrt_notification::Toast;
        // Saat dijalankan dari target/ (dev) aplikasi belum terdaftar di Windows; pakai ID PowerShell seperti plugin.
        let dev = std::env::current_exe()
            .ok()
            .and_then(|exe| exe.parent().map(|dir| dir.ends_with("target/debug") || dir.ends_with("target/release")))
            .unwrap_or(false);
        let identifier = app.config().identifier.clone();
        let app_id = if dev { Toast::POWERSHELL_APP_ID } else { identifier.as_str() };
        let handle = app.clone();
        Toast::new(app_id)
            .title(&title)
            .text1(&body)
            .on_activated(move |_| {
                if let Some(window) = handle.webview_windows().into_values().next() {
                    let _ = window.unminimize();
                    let _ = window.show();
                    let _ = window.set_focus();
                }
                if let Some(path) = &path {
                    let _ = handle.emit("open-path", path);
                }
                Ok(())
            })
            .show()
            .map_err(|e| e.to_string())
    }
    #[cfg(not(windows))]
    {
        use tauri_plugin_notification::NotificationExt;
        // shortcut: di Linux/macOS klik notifikasi belum membuka halamannya (plugin tidak memberi callback klik).
        let _ = path;
        app.notification()
            .builder()
            .title(title)
            .body(body)
            .show()
            .map_err(|e| e.to_string())
    }
}

// Daftar favorit untuk pemeriksa episode baru di latar belakang (Android: EpisodeCheckWorker.kt membaca
// watchlist.json di folder data aplikasi). Ditulis ke file sementara lalu di-rename supaya tidak terbaca setengah jadi.
#[tauri::command]
fn save_watchlist<R: tauri::Runtime>(app: tauri::AppHandle<R>, json: String) -> Result<(), String> {
    use tauri::Manager;
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let tmp = dir.join("watchlist.json.tmp");
    std::fs::write(&tmp, json).map_err(|e| e.to_string())?;
    std::fs::rename(tmp, dir.join("watchlist.json")).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            // Pembaruan otomatis hanya di desktop; Android mengunduh APK baru dari GitHub Releases.
            #[cfg(desktop)]
            {
                app.handle().plugin(tauri_plugin_updater::Builder::new().build())?;
                app.handle().plugin(tauri_plugin_process::init())?;
            }
            #[cfg(mobile)]
            let _ = app;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![show_notification, save_watchlist])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
