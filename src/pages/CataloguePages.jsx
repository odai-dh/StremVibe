import { Link, useParams, useSearchParams } from "react-router";
import { movieGenres } from "../api/genres";
import { sameSlug } from "../api/format";
import Catalogue from "../components/Catalogue";
import GenreIndex from "../components/GenreIndex";
import PosterGrid from "../components/PosterGrid";
import { useLiked } from "../components/Liked";
import usePageTitle from "../components/usePageTitle";

const popular = { include_adult: false, sort_by: "popularity.desc" };

export function FilmsPage() {
  usePageTitle("Popular films");
  return (
    <>
      <h1>Popular films</h1>
      <Catalogue path="/discover/movie" params={popular} type="movie" what="films" />
    </>
  );
}

export function TvPage() {
  usePageTitle("Popular TV shows");
  return (
    <>
      <h1>Popular TV shows</h1>
      <Catalogue path="/discover/tv" params={popular} type="tv" what="TV shows" />
    </>
  );
}

export function GenresPage() {
  usePageTitle("Genres");
  return (
    <>
      <h1>Films by genre</h1>
      <GenreIndex />
    </>
  );
}

export function GenrePage() {
  const { genreName } = useParams();
  const genre = movieGenres.find(({ name }) => sameSlug(name, genreName));
  usePageTitle(genre?.name || "Genre not found");

  if (!genre) {
    return (
      <>
        <h1>No genre called “{genreName}”</h1>
        <GenreIndex />
      </>
    );
  }
  return (
    <>
      <h1>{genre.name}</h1>
      <Catalogue
        key={genre.id}
        path="/discover/movie"
        params={{ ...popular, with_genres: genre.id }}
        type="movie"
        what={`${genre.name.toLowerCase()} films`}
      />
    </>
  );
}

export function SearchPage() {
  const [params] = useSearchParams();
  const query = params.get("q") || "";
  usePageTitle(query ? `Search: ${query}` : "Search");

  if (!query) return <h1>Type a film title in the search field above</h1>;
  return (
    <>
      <h1>Films matching “{query}”</h1>
      <Catalogue
        key={query}
        path="/search/movie"
        params={{ query, include_adult: false }}
        type="movie"
        what="results"
      />
    </>
  );
}

export function LikedPage() {
  const { liked } = useLiked();
  usePageTitle("Liked");
  return (
    <>
      <h1>Liked</h1>
      {liked.length ? (
        <PosterGrid items={liked} />
      ) : (
        <p className="status">
          Nothing here yet. Open a film and choose “Like” to keep it here.{" "}
          <Link to="/movies">See popular films</Link>
        </p>
      )}
    </>
  );
}

export function NotFoundPage() {
  usePageTitle("Page not found");
  return (
    <>
      <h1>This page doesn’t exist</h1>
      <p className="status"><Link to="/">See what’s on at the cinema</Link></p>
    </>
  );
}
