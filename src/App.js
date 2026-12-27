import { BrowserRouter, Route, Routes } from "react-router";
import Layout from "./components/Layout";
import { LikedProvider } from "./components/Liked";
import HomePage from "./pages/HomePage";
import TitlePage from "./pages/TitlePage";
import PersonPage from "./pages/PersonPage";
import {
  FilmsPage,
  GenrePage,
  GenresPage,
  LikedPage,
  NotFoundPage,
  SearchPage,
  TvPage,
} from "./pages/CataloguePages";

export default function App() {
  return (
    <LikedProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="movies" element={<FilmsPage />} />
            <Route path="movies/:slug" element={<TitlePage key="movie" type="movie" />} />
            <Route path="tv-shows" element={<TvPage />} />
            <Route path="tv-shows/:slug" element={<TitlePage key="tv" type="tv" />} />
            <Route path="genres" element={<GenresPage />} />
            <Route path="genre/:genreName" element={<GenrePage />} />
            <Route path="liked" element={<LikedPage />} />
            <Route path="search-results" element={<SearchPage />} />
            <Route path="cast/:id" element={<PersonPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LikedProvider>
  );
}
