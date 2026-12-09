import { Route, Routes } from "react-router";
import AppLayout from "./components/layout/AppLayout";
import DiscoverPage from "./pages/DiscoverPage";
import AnimeDetailPage from "./pages/AnimeDetailPage";
import WatchPage from "./pages/WatchPage";
import MoviePage from "./pages/MoviePage";
import HistoryPage from "./pages/HistoryPage";
import FavoritesPage from "./pages/FavoritesPage";
import SettingsPage from "./pages/SettingsPage";
import HomePage from "./pages/HomePage";
import SearchPage from "./pages/SearchPage";
import SchedulePage from "./pages/SchedulePage";
import GenrePage from "./pages/GenrePage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="discover" element={<DiscoverPage />} />
        <Route path="anime/:animeId" element={<AnimeDetailPage />} />
        <Route path="watch/:episodeId" element={<WatchPage />} />
        <Route path="movie/:slug" element={<MoviePage />} />
        <Route path="genres/:genreId" element={<GenrePage />} />
        <Route path="schedule" element={<SchedulePage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="favorites" element={<FavoritesPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}
