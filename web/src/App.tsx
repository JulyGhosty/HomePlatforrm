import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AssistantPage } from './pages/AssistantPage';
import { GuidePage } from './pages/GuidePage';
import { GuidesPage } from './pages/GuidesPage';
import { HomePage } from './pages/HomePage';
import { ListingMapPage } from './pages/ListingMapPage';
import { ListingPage } from './pages/ListingPage';
import { MapPage } from './pages/MapPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ResultsPage } from './pages/ResultsPage';
import { SearchPage } from './pages/SearchPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <Routes>
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/listings/:id" element={<ListingPage />} />
      <Route path="/listings/:id/map" element={<ListingMapPage />} />
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/search/results" element={<ResultsPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/guides" element={<GuidesPage />} />
        <Route path="/guides/:id" element={<GuidePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
