import { useState } from "react";
import { Download, Heart, RefreshCw, Upload } from "lucide-react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { donateUrl } from "../services/api/sources";
import { exportBackup, importBackup } from "../features/library/backup";
import { setPreferredQuality, useLibrary } from "../features/library/store";
import { APP_VERSION, useAppUpdate } from "../features/update/useAppUpdate";
import { InstallUpdateButton } from "../components/common/UpdateBanner";

const QUALITIES = [
  { value: null, label: "Otomatis (tertinggi)" },
  { value: 720, label: "720p" },
  { value: 480, label: "480p" },
  { value: 360, label: "360p (hemat kuota)" },
];

type Status = { kind: "success" | "error"; message: string } | null;

const buttonClass = "btn btn-secondary";

export default function SettingsPage() {
  const { history, favorites, preferredQuality } = useLibrary();
  const donate = donateUrl();
  const [status, setStatus] = useState<Status>(null);
  const [busy, setBusy] = useState(false);
  const appUpdate = useAppUpdate();

  async function run(action: () => Promise<string | null>) {
    setBusy(true);
    setStatus(null);
    try {
      const message = await action();
      if (message) setStatus({ kind: "success", message });
    } catch (error) {
      setStatus({
        kind: "error",
        message: error instanceof Error ? error.message : "Terjadi kesalahan saat memproses file.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Pengaturan</h1>

      {/* Layar lebar: panel berdampingan, bukan satu kolom sempit di kiri. */}
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-2 2xl:grid-cols-3">

      <section className="panel p-5 md:p-6" aria-labelledby="quality-heading">
        <h2 id="quality-heading" className="text-lg font-bold">
          Kualitas video
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Server dipilih otomatis dengan kualitas ini, atau yang terdekat di bawahnya kalau tidak tersedia.
          Kamu tetap bisa ganti server di halaman tonton.
        </p>
        <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-labelledby="quality-heading">
          {QUALITIES.map(({ value, label }) => (
            <button
              key={label}
              role="radio"
              aria-checked={preferredQuality === value}
              onClick={() => setPreferredQuality(value)}
              className="chip"
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="panel p-5 md:p-6" aria-labelledby="backup-heading">
        <h2 id="backup-heading" className="text-lg font-bold">
          Backup data
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Wibawang tidak memakai akun. Riwayat dan favorit hanya tersimpan di perangkat ini. Ekspor ke
          file untuk dipindahkan ke perangkat lain, lalu impor di sana.
        </p>
        <p className="mt-3 text-sm font-medium text-ink tabular-nums">
          Saat ini: {history.length} anime di riwayat, {favorites.length} favorit.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            disabled={busy}
            onClick={() =>
              run(async () => {
                const path = await exportBackup();
                if (!path) return null;
                // Android memberi alamat content:// yang tidak bermakna bagi pengguna.
                return path.startsWith("content://")
                  ? "Backup tersimpan di folder yang kamu pilih."
                  : `Backup tersimpan di ${path}`;
              })
            }
            className={buttonClass}
          >
            <Download size={16} aria-hidden="true" /> Ekspor backup
          </button>
          <button
            disabled={busy}
            onClick={() =>
              run(async () => {
                const result = await importBackup();
                return (
                  result &&
                  `Backup digabung: ${result.history} riwayat dan ${result.favorites} favorit dari file.`
                );
              })
            }
            className={buttonClass}
          >
            <Upload size={16} aria-hidden="true" /> Impor backup
          </button>
        </div>
        <p className="mt-3 text-[13px] text-faint">
          Impor menggabungkan isi file dengan data yang sudah ada; tidak ada yang dihapus.
        </p>

        {status && (
          <p
            role={status.kind === "error" ? "alert" : "status"}
            className={`mt-4 text-sm ${status.kind === "error" ? "text-danger" : "text-success"}`}
          >
            {status.message}
          </p>
        )}
      </section>

      <section className="panel p-5 md:p-6" aria-labelledby="update-heading">
        <h2 id="update-heading" className="text-lg font-bold">
          Pembaruan
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">Versi terpasang: {APP_VERSION}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3" aria-live="polite">
          <button
            disabled={appUpdate.isFetching}
            onClick={() => appUpdate.refetch()}
            className={buttonClass}
          >
            <RefreshCw size={16} aria-hidden="true" />
            {appUpdate.isFetching ? "Mengecek…" : "Cek pembaruan"}
          </button>
          {!appUpdate.isFetching &&
            (appUpdate.isError ? (
              <span className="text-sm text-danger">Tidak bisa mengecek pembaruan. Periksa koneksi internet.</span>
            ) : appUpdate.data ? (
              <>
                <span className="text-sm text-ink">Versi {appUpdate.data.version} tersedia.</span>
                <InstallUpdateButton update={appUpdate.data} />
              </>
            ) : (
              appUpdate.isSuccess && <span className="text-sm font-medium text-success">Sudah versi terbaru.</span>
            ))}
        </div>
      </section>

      {donate && (
        <section className="panel p-5 md:p-6" aria-labelledby="donate-heading">
          <h2 id="donate-heading" className="text-lg font-bold">
            Dukung Wibawang
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Wibawang gratis dan tanpa iklan. Kalau terbantu, kamu bisa traktir lewat Saweria (QRIS, GoPay, OVO, DANA).
          </p>
          <button onClick={() => void openUrl(donate)} className="btn btn-primary mt-4">
            <Heart size={16} aria-hidden="true" />
            Traktir di Saweria
          </button>
        </section>
      )}
      </div>
    </div>
  );
}
