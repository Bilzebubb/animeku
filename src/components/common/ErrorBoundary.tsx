import { Component, type ReactNode } from "react";

// Error tak terduga saat menampilkan halaman (mis. penyimpanan perangkat penuh) tidak boleh membuat jendela kosong.
export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="page-title">Terjadi kesalahan</h1>
        <p className="max-w-md text-sm text-muted">
          Halaman ini gagal ditampilkan. Riwayat dan favoritmu tetap aman.
        </p>
        {/* Ke beranda, bukan muat ulang halaman yang sama, supaya tidak langsung gagal lagi. */}
        <button
          onClick={() => location.assign("/")}
          className="btn btn-primary"
        >
          Kembali ke beranda
        </button>
      </div>
    );
  }
}
