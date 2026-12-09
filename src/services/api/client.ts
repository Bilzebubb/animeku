import { fetch } from "@tauri-apps/plugin-http";

export interface Pagination {
  currentPage: number;
  prevPage: number | null;
  hasPrevPage: boolean;
  nextPage: number | null;
  hasNextPage: boolean;
  // null: sumber tidak memberi jumlah halaman (oploverz).
  totalPages: number | null;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36";

// Server yang menerima koneksi tapi tidak menjawab tidak boleh membuat layar memuat selamanya.
const TIMEOUT_MS = 20_000;

// Request lewat plugin HTTP Tauri (Rust), jadi tidak kena CORS. Scope http di src-tauri/capabilities/default.json mengizinkan semua https karena domain sumber bisa berganti lewat sources.json.
async function send(url: string, init: RequestInit): Promise<Response> {
  let response: Response;
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  try {
    response = await fetch(url, {
      ...init,
      signal: init.signal ? AbortSignal.any([init.signal, timeout]) : timeout,
      headers: { "User-Agent": USER_AGENT, ...init.headers },
    });
  } catch (error) {
    if (init.signal?.aborted) throw error;
    if (timeout.aborted) throw new ApiError("Sumber anime tidak merespons. Coba lagi nanti.");
    throw new ApiError(
      "Tidak dapat terhubung ke sumber anime. Periksa koneksi internet.",
    );
  }

  if (!response.ok) {
    throw new ApiError(
      `Sumber anime mengembalikan error (${response.status}).`,
      response.status,
    );
  }

  return response;
}

export async function fetchDocument(
  url: string,
  signal?: AbortSignal,
): Promise<Document> {
  const response = await send(url, { signal });
  let html: string;
  try {
    html = await response.text();
  } catch (error) {
    if (signal?.aborted) throw error;
    // Batas waktu habis saat isi halaman masih diunduh.
    throw new ApiError("Sumber anime tidak merespons. Coba lagi nanti.");
  }
  if (!html.trim()) throw new ApiError("Sumber anime mengembalikan halaman kosong.");

  return new DOMParser().parseFromString(html, "text/html");
}

export async function fetchJson<T>(url: string, headers: Record<string, string>, signal?: AbortSignal): Promise<T> {
  const response = await send(url, { headers, signal });
  try {
    return (await response.json()) as T;
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError("Respons bukan JSON yang valid.");
  }
}

// POST form ala admin-ajax WordPress; Origin dan Referer wajib dikirim agar sumber menerima request.
export async function postForm<T>(
  url: string,
  body: Record<string, string>,
  referer: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await send(url, {
    method: "POST",
    body: new URLSearchParams(body).toString(),
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      Origin: new URL(url).origin,
      Referer: referer,
    },
    signal,
  });

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError("Respons sumber anime bukan JSON yang valid.");
  }
}
