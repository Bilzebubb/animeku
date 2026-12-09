# Wibawang

Aplikasi nonton anime subtitle Indonesia untuk Windows, macOS, Linux, dan Android. Tanpa akun, tanpa iklan, dan semua datamu (riwayat, favorit, episode yang sudah ditonton) tersimpan di perangkatmu sendiri.

Wibawang tidak menyimpan video apa pun. Aplikasi ini mengambil daftar anime dan pemutar video dari situs fansub Indonesia, lalu menampilkannya dengan tampilan yang lebih rapi.

## Unduh

Semua file ada di halaman **[Rilis terbaru](https://github.com/Bilzebubb/animeku/releases/latest)**, bagian *Assets*. Pilih sesuai perangkatmu:

| Perangkat | File yang diunduh |
|---|---|
| Windows 10/11 | `Wibawang_…_x64-setup.exe` |
| macOS (Apple M1/M2/M3/M4) | `Wibawang_…_aarch64.dmg` |
| macOS (Intel) | `Wibawang_…_x64.dmg` |
| Ubuntu, Debian, Mint, Pop!_OS | `Wibawang_…_amd64.deb` |
| Fedora, openSUSE | `Wibawang-…x86_64.rpm` |
| Linux lainnya (Arch, Manjaro, dll.) | `Wibawang_…_amd64.AppImage` |
| Android 7.0 ke atas | `Wibawang_…_android.apk` |

File berakhiran `.sig`, `.tar.gz`, `.msi`, dan `latest.json` dipakai untuk pembaruan otomatis, jadi tidak perlu diunduh.

## Cara memasang

### Windows

1. Jalankan file `…_x64-setup.exe`.
2. Kalau muncul **"Windows protected your PC"**, klik **More info** → **Run anyway**. Peringatan ini muncul karena aplikasinya belum punya sertifikat berbayar dari Microsoft, bukan karena berbahaya.
3. Ikuti langkah pemasangan sampai selesai.

### Android

1. Unduh file `.apk` lewat browser di HP.
2. Buka filenya. Kalau diminta, izinkan browser atau file manager untuk **menginstal aplikasi tidak dikenal**.
3. Ketuk **Instal**. Kalau Play Protect memberi peringatan, pilih **Tetap instal**.
4. Kalau diminta, izinkan **notifikasi** supaya kamu diberi tahu kalau ada episode baru dari anime favoritmu.

### macOS

1. Buka file `.dmg`, lalu seret **Wibawang** ke folder **Applications**.
2. Karena aplikasinya belum ditandatangani Apple, macOS akan menolak membukanya (biasanya dengan pesan *"rusak"* atau *"tidak dapat diverifikasi"*). Buka **Terminal**, jalankan:
   ```
   xattr -cr /Applications/Wibawang.app
   ```
3. Setelah itu Wibawang bisa dibuka seperti biasa.

### Linux

- **`.deb`** (Ubuntu dan turunannya): `sudo apt install ./Wibawang_…_amd64.deb`
- **`.rpm`** (Fedora/openSUSE): `sudo dnf install ./Wibawang-…x86_64.rpm`
- **`.AppImage`** (distro mana pun):
  ```
  chmod +x Wibawang_…_amd64.AppImage
  ./Wibawang_…_amd64.AppImage
  ```
  Kalau tidak mau terbuka, pasang paket `libfuse2` (atau `fuse2`) dulu.

Butuh distro 64-bit (Intel/AMD) yang cukup baru, setara Ubuntu 22.04 atau lebih baru. Linux ARM (Raspberry Pi dan sejenisnya) belum didukung.

## Pembaruan

- **Windows, macOS, Linux:** aplikasi mengecek versi baru setiap kali dibuka. Kalau ada, muncul tombol untuk memasangnya langsung. Bisa juga dicek manual di **Pengaturan → Cek pembaruan**.
- **Android:** aplikasi memberi tahu kalau ada versi baru, lalu membuka unduhan APK barunya di browser. Pasang APK barunya di atas yang lama; datamu tetap ada.

## Pindah perangkat

Karena tidak ada akun, data tidak ikut pindah sendiri. Untuk memindahkannya:

1. Di perangkat lama: **Pengaturan → Ekspor backup**, lalu simpan filenya.
2. Kirim file itu ke perangkat baru (kabel, Drive, chat, dll.).
3. Di perangkat baru: **Pengaturan → Impor backup**. Isinya digabung dengan data yang sudah ada; tidak ada yang terhapus.

Sebaiknya ekspor backup sesekali, dan selalu sebelum menghapus aplikasi, karena menghapus aplikasi juga menghapus datanya.

## Kalau ada masalah

- **Daftar anime tidak muncul:** periksa koneksi internet. Situs sumbernya kadang pindah alamat; aplikasi mengikuti alamat baru secara otomatis, jadi coba buka ulang aplikasinya beberapa saat kemudian.
- **Video tidak jalan:** di halaman nonton, pilih server lain di panel **Server**, atau coba sumber **Cadangan**.
- Masalah lain bisa dilaporkan di [Issues](https://github.com/Bilzebubb/animeku/issues).

## Untuk pengembang

Dibangun dengan Tauri 2, React, dan TypeScript. Logika pengambilan data diadaptasi dari [wajik-anime-api](https://github.com/wajik45/wajik-anime-api) (MIT). Perintah build, arsitektur, dan cara merilis ada di [CLAUDE.md](CLAUDE.md).

```
npm install
npm run tauri dev
```
