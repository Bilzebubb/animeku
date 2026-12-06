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
        className="rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-violet-300"
      >
        {state === "busy" ? "Memasang…" : isAndroid ? "Unduh APK" : "Perbarui"}
      </button>
      {state === "error" && (
        <span role="alert" className="text-sm text-red-300">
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
    <div role="status" className="flex flex-wrap items-center gap-3 bg-violet-950 px-4 py-2 text-sm md:px-6">
      <span className="flex-1">WiBilzebub {update.version} sudah tersedia.</span>
      <InstallUpdateButton update={update} />
      <button
        onClick={() => setHidden(true)}
        className="rounded-lg px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-violet-300"
      >
        Nanti
      </button>
    </div>
  );
}
