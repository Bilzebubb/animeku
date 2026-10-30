export const DEFAULT_BASE_URL = "http://localhost:3001";

export interface Pagination {
  currentPage: number;
  prevPage: number | null;
  hasPrevPage: boolean;
  nextPage: number | null;
  hasNextPage: boolean;
  totalPages: number;
}

export interface ApiEnvelope<T> {
  statusCode: number;
  statusMessage: string;
  message: string;
  data: T;
  pagination?: Pagination | null;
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

export async function apiGet<T>(
  path: string,
  options: { baseUrl?: string; signal?: AbortSignal } = {},
): Promise<ApiEnvelope<T>> {
  const baseUrl = options.baseUrl ?? DEFAULT_BASE_URL;

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, { signal: options.signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError")
      throw error;
    throw new ApiError(
      "Tidak dapat terhubung ke API. Pastikan server berjalan.",
    );
  }

  if (!response.ok) {
    throw new ApiError(
      `API mengembalikan error (${response.status}).`,
      response.status,
    );
  }

  try {
    return (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new ApiError("Respons API bukan JSON yang valid.");
  }
}
