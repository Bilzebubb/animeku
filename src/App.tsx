import { Navigate, Route, Routes, useLocation } from "react-router";
import AppLayout from "./components/layout/AppLayout";
import AnimeDetailPage from "./pages/AnimeDetailPage";
import WatchPage from "./pages/WatchPage";
import MoviePage from "./pages/MoviePage";
import HistoryPage from "./pages/HistoryPage";
import FavoritesPage from "./pages/FavoritesPage";
import SettingsPage from "./pages/SettingsPage";
import HomePage from "./pages/HomePage";
import SchedulePage from "./pages/SchedulePage";
import GenrePage from "./pages/GenrePage";
import MangaPage from "./pages/MangaPage";
import MangaDetailPage from "./pages/MangaDetailPage";
import ReaderPage from "./pages/ReaderPage";

// Cari dan Jelajah sudah menyatu di Beranda; alamat lama (mis. /search?q=…) diteruskan ke sana.
function ToHome() {
  return <Navigate to={{ pathname: "/", search: useLocation().search }} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="search" element={<ToHome />} />
        <Route path="discover" element={<ToHome />} />
        <Route path="anime/:animeId" element={<AnimeDetailPage />} />
        <Route path="watch/:episodeId" element={<WatchPage />} />
        <Route path="movie/:slug" element={<MoviePage />} />
        <Route path="genres/:genreId" element={<GenrePage />} />
        <Route path="manga" element={<MangaPage />} />
        <Route path="manga/:mangaId" element={<MangaDetailPage />} />
        <Route path="read/:chapterId" element={<ReaderPage />} />
        <Route path="schedule" element={<SchedulePage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="favorites" element={<FavoritesPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}
