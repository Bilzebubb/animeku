import { Route, Routes } from "react-router";
import AppLayout from "./components/layout/AppLayout";
import PagePlaceholder from "./pages/PagePlaceholder";
import DiscoverPage from "./pages/DiscoverPage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<PagePlaceholder title="Home" />} />
        <Route path="discover" element={<DiscoverPage />} />
        <Route
          path="anime/:animeId"
          element={<PagePlaceholder title="Detail Anime" />}
        />
        <Route
          path="schedule"
          element={<PagePlaceholder title="Release Schedule" />}
        />
        <Route
          path="history"
          element={<PagePlaceholder title="Watch History" />}
        />
        <Route
          path="favorites"
          element={<PagePlaceholder title="Favorites" />}
        />
        <Route path="settings" element={<PagePlaceholder title="Settings" />} />
        <Route path="about" element={<PagePlaceholder title="About" />} />
      </Route>
    </Routes>
  );
}
