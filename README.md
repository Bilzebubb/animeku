# Wibawang

An app for watching anime with Indonesian subtitles on Windows, macOS, Linux, and Android. No account, no ads, and all your data (history, favorites, watched episodes) stays on your own device.

Wibawang does not host any videos. It takes the anime lists and video players from Indonesian fansub sites and shows them in a cleaner interface.

## Download

The easiest way is the website: **[wibawang.pages.dev](https://wibawang.pages.dev)**. It always offers the latest version for your device.

The same files are also on the **[latest release](https://github.com/Bilzebubb/animeku/releases/latest)** page, under *Assets*. Pick the one for your device:

| Device | File to download |
|---|---|
| Windows 10/11 | `Wibawang_…_x64-setup.exe` |
| macOS (Apple M1/M2/M3/M4) | `Wibawang_…_aarch64.dmg` |
| macOS (Intel) | `Wibawang_…_x64.dmg` |
| Ubuntu, Debian, Mint, Pop!_OS | `Wibawang_…_amd64.deb` |
| Fedora, openSUSE | `Wibawang-…x86_64.rpm` |
| Other Linux (Arch, Manjaro, etc.) | `Wibawang_…_amd64.AppImage` |
| Android 7.0 or later | `Wibawang_…_android.apk` |

Files ending in `.sig`, `.tar.gz`, `.msi`, and `latest.json` are used for automatic updates, so you don't need to download them.

## Installing

### Windows

1. Run the `…_x64-setup.exe` file.
2. If **"Windows protected your PC"** appears, click **More info** → **Run anyway**. This warning appears because the app does not have a paid Microsoft certificate yet, not because it is harmful.
3. Follow the installer to the end.

### Android

1. Download the `.apk` file with your phone's browser.
2. Open the file. If asked, allow the browser or file manager to **install unknown apps**.
3. Tap **Install**. If Play Protect shows a warning, choose **Install anyway**.
4. If asked, allow **notifications** so you are told when your favorite anime has a new episode.

### macOS

1. Open the `.dmg` file and drag **Wibawang** into the **Applications** folder.
2. Because the app is not signed by Apple, macOS will refuse to open it (usually saying it is *"damaged"* or *"cannot be verified"*). Open **Terminal** and run:
   ```
   xattr -cr /Applications/Wibawang.app
   ```
3. After that, Wibawang opens normally.

### Linux

- **`.deb`** (Ubuntu and derivatives): `sudo apt install ./Wibawang_…_amd64.deb`
- **`.rpm`** (Fedora/openSUSE): `sudo dnf install ./Wibawang-…x86_64.rpm`
- **`.AppImage`** (any distro):
  ```
  chmod +x Wibawang_…_amd64.AppImage
  ./Wibawang_…_amd64.AppImage
  ```
  If it won't open, install the `libfuse2` (or `fuse2`) package first.

Requires a fairly recent 64-bit (Intel/AMD) distro, Ubuntu 22.04 or equivalent and newer. ARM Linux (Raspberry Pi and similar) is not supported yet.

## Updates

- **Windows, macOS, Linux:** the app checks for a new version every time it opens. If there is one, a button appears to install it right away. You can also check manually in **Pengaturan (Settings) → Cek pembaruan (Check for updates)**.
- **Android:** the app tells you when a new version is out and opens the new APK download in your browser. Install the new APK over the old one; your data is kept.

## Moving to another device

Since there is no account, your data does not move by itself. To move it:

1. On the old device: **Pengaturan (Settings) → Ekspor backup (Export backup)**, then save the file.
2. Send that file to the new device (cable, Drive, chat, etc.).
3. On the new device: **Pengaturan (Settings) → Impor backup (Import backup)**. Its contents are merged with the existing data; nothing is deleted.

Export a backup now and then, and always before uninstalling the app, because uninstalling also deletes its data.

## Troubleshooting

- **Anime list doesn't load:** check your internet connection. The source sites sometimes move to a new address; the app follows the new address automatically, so try reopening the app a little later.
- **Video doesn't play:** on the watch page, pick another server in the **Server** panel, or try the **Cadangan** (backup) source.
- Other problems can be reported in [Issues](https://github.com/Bilzebubb/animeku/issues).

## For developers

Built with Tauri 2, React, and TypeScript. The scraping logic is adapted from [wajik-anime-api](https://github.com/wajik45/wajik-anime-api) (MIT). Build commands, architecture, and release steps are in [CLAUDE.md](CLAUDE.md).

```
npm install
npm run tauri dev
```
