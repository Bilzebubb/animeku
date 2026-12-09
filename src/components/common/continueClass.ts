// Baris "Lanjutkan menonton"/"Lanjut baca": ponsel 1 kartu, layar sedang 2, desktop 3; sisanya lewat Riwayat.
// Kartu ke-2 baru tampil mulai md, kartu ke-3 mulai xl.
export const continueClass = (index: number) =>
  index === 0 ? "" : index === 1 ? "max-md:hidden" : "max-xl:hidden";
