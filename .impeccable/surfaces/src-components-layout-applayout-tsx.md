---
version: 1
slug: "src-components-layout-applayout-tsx"
primary_target: "src/components/layout/AppLayout.tsx"
related_targets: ["src/App.tsx"]
---

# Surface brief: seluruh shell aplikasi WiBilzebub

Scope: semua halaman di bawah AppLayout (beranda, cari, jelajah, genre, jadwal, detail anime, tonton, film, riwayat, favorit, pengaturan). Mode: Operate.
Job: membuka aplikasi dan sampai ke episode berikutnya secepat mungkin; menjelajah katalog; melacak apa yang sudah ditonton.
Constraints: semua fitur, alur, dan data tetap; teks UI berbahasa Indonesia; harus terasa akrab seperti app anime umumnya (Crunchyroll/Bstation/Wibuku) dan tidak polos; satu UI untuk sentuh dan mouse.

## Direction contract

THESIS: Satu seri adalah satu jalur kereta, setiap episode satu stasiun bernomor. Menolak dinding poster abu-abu dengan satu aksen violet yang dikirim setiap app kategori ini.

OWN-WORLD: Latar papan stasiun malam biru-hitam (#0d1117), panel satu tingkat lebih terang, garis rambut #1f2733. Warna jalur sebagai kode fungsi: vermilion (#ff5a36) jalur utama = aksi & progres, tujuh warna hari di jadwal. Penanda stasiun persegi-bulat dengan nomor tabular tebal (Barlow). Tangga status episode dibaca dari bentuk: kosong, baru, sedang (cincin), sudah (terisi).

STORY: Pengunjung melihat di mana dia berhenti di tiap seri, sadar episode baru sudah tiba, lalu menekan satu tombol untuk lanjut.

FIRST VIEWPORT: Desktop: sidebar 240px kiri; beranda dibuka "Lanjutkan menonton" sebagai kartu lebar berisi poster, judul, garis rute dengan penanda stasiun episode, dan tombol vermilion "Lanjut Ep N" di kanan bawah; di bawahnya grid poster "Sedang tayang" dengan penanda EP. Ponsel: header + bar bawah, kartu lanjut menonton satu kolom bergulir horizontal.

FORM: Papan & peta jalur stasiun kereta Jepang, kandidat 6 dari daftar berurutan saya. seed:9f716e0949fd404e. Gerak khas: penanda stasiun dan garis rute di daftar episode, lanjut menonton, riwayat, dan pemutar.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Raises
- Atlas bintang: tangga status tetap dari bentuk, bukan hanya warna.
- Konsol: aksi merusak dipisah ruang kosong, bergaris tepi sampai difokus.
- Crouwel: grid poster mengalir per kolom utuh, satu ritme jarak 4px.
- Kaset: waktu & durasi rata kanan, angka tabular.

## Unresolved
- Tidak ada.
