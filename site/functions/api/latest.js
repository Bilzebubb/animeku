import { latestVersion } from "../../lib/release.js";

// Versi terbaru untuk ditampilkan di halaman.
export async function onRequestGet() {
  try {
    return Response.json(await latestVersion(), { headers: { "Cache-Control": "public, max-age=300" } });
  } catch {
    return Response.json({ version: null }, { status: 502 });
  }
}
