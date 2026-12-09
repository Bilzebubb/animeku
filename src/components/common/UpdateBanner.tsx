import { useState } from "react";
import { isAndroid, useAppUpdate, type AppUpdate } from "../../features/update/useAppUpdate";

export function InstallUpdateButton({ update }: { update: AppUpdate }) {
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");

  async function install() {
    setState("busy");
    try {
      await update.install();
      setState("idle");
    } catch {
      setState("error");
    }
  }

  return (
    <>
      <button
        onClick={install}
        disabled={state === "busy"}
        className="btn btn-sm btn-primary"
      >
        {state === "busy" ? "Memasang…" : isAndroid ? "Unduh APK" : "Perbarui"}
      </button>
      {state === "error" && (
        <span role="alert" className="text-sm text-danger">
          Gagal memperbarui. Coba lagi.
        </span>
      )}
    </>
  );
}

// Muncul di atas konten kalau ada versi baru; "Nanti" menyembunyikannya sampai aplikasi dibuka lagi.
export default function UpdateBanner() {
  const { data: update } = useAppUpdate();
  const [hidden, setHidden] = useState(false);
  if (!update || hidden) return null;

  return (
    <div role="status" className="flex flex-wrap items-center gap-3 border-b border-accent/30 bg-accent-soft px-4 py-2 text-sm font-medium md:px-8 lg:px-10">
      <span className="flex-1">WiBilzebub {update.version} sudah tersedia.</span>
      <InstallUpdateButton update={update} />
      <button
        onClick={() => setHidden(true)}
        className="btn btn-sm btn-ghost"
      >
        Nanti
      </button>
    </div>
  );
}
