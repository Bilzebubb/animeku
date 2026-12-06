import { useState } from "react";
import { Download, RefreshCw, Upload } from "lucide-react";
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

const buttonClass =
  "inline-flex items-center gap-2 rounded-lg bg-zinc-800 px-4 py-2 text-sm font-medium hover:bg-zinc-700 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-violet-400";

export default function SettingsPage() {
  const { history, favorites, preferredQuality } = useLibrary();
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
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <section className="mt-6 rounded-xl bg-zinc-900 p-5" aria-labelledby="quality-heading">
        <h2 id="quality-heading" className="text-lg font-semibold">
          Kualitas video
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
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
              className="rounded-lg bg-zinc-800 px-3 py-1.5 text-sm hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-violet-400 aria-checked:bg-violet-600 aria-checked:text-white"
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-xl bg-zinc-900 p-5" aria-labelledby="backup-heading">
        <h2 id="backup-heading" className="text-lg font-semibold">
          Backup data
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          WiBilzebub tidak memakai akun. Riwayat dan favorit hanya tersimpan di perangkat ini. Ekspor ke
          file untuk dipindahkan ke perangkat lain, lalu impor di sana.
        </p>
        <p className="mt-3 text-sm text-zinc-300">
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
        <p className="mt-3 text-xs text-zinc-500">
          Impor menggabungkan isi file dengan data yang sudah ada; tidak ada yang dihapus.
        </p>

        {status && (
          <p
            role={status.kind === "error" ? "alert" : "status"}
            className={`mt-4 text-sm ${status.kind === "error" ? "text-red-300" : "text-emerald-300"}`}
          >
            {status.message}
          </p>
        )}
      </section>

      <section className="mt-6 rounded-xl bg-zinc-900 p-5" aria-labelledby="update-heading">
        <h2 id="update-heading" className="text-lg font-semibold">
          Pembaruan
        </h2>
        <p className="mt-1 text-sm text-zinc-400">Versi terpasang: {APP_VERSION}</p>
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
              <span className="text-sm text-red-300">Tidak bisa mengecek pembaruan. Periksa koneksi internet.</span>
            ) : appUpdate.data ? (
              <>
                <span className="text-sm text-zinc-300">Versi {appUpdate.data.version} tersedia.</span>
                <InstallUpdateButton update={appUpdate.data} />
              </>
            ) : (
              appUpdate.isSuccess && <span className="text-sm text-emerald-300">Sudah versi terbaru.</span>
            ))}
        </div>
      </section>
    </div>
  );
}
