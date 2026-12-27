import { useState } from "react";
import { Link, useParams } from "react-router";
import { image, useTMDB } from "../api/tmdb";
import { formatDate, itemPath, titleOf, yearOf } from "../api/format";
import Status from "../components/Status";
import usePageTitle from "../components/usePageTitle";

const SHOWN = 15;

export default function PersonPage() {
  const { id } = useParams();
  const { data: person, ...status } = useTMDB(`/person/${id}`, {
    append_to_response: "movie_credits",
  });
  const [showAll, setShowAll] = useState(false);
  usePageTitle(person?.name);

  if (!person) return <Status {...status} what="this person" />;

  // One line per film, newest first. Films without a date are not out yet.
  const films = [...new Map(person.movie_credits.cast.map((film) => [film.id, film])).values()].sort(
    (a, b) => (b.release_date || "9999").localeCompare(a.release_date || "9999")
  );
  const paragraphs = person.biography.split(/\n+/).filter(Boolean);
  const born = [formatDate(person.birthday), person.place_of_birth].filter(Boolean).join(", ");

  return (
    <article className="title-page" key={person.id}>
      <header><h1>{person.name}</h1></header>
      <div className="title-poster">
        {person.profile_path && <img className="poster" src={image(person.profile_path, "h632")} alt={person.name} />}
      </div>
      <div className="title-body">
        <dl className="facts">
          {born && <div><dt>Born</dt><dd>{born}</dd></div>}
          {person.deathday && <div><dt>Died</dt><dd>{formatDate(person.deathday)}</dd></div>}
        </dl>
        {paragraphs.length > 0 && <p className="overview">{paragraphs[0]}</p>}
        {paragraphs.length > 1 && (
          <details className="biography">
            <summary>Rest of the biography</summary>
            {paragraphs.slice(1).map((text, i) => <p key={i}>{text}</p>)}
          </details>
        )}
        {films.length > 0 && (
          <section>
            <h2>Films</h2>
            <ul className="filmography">
              {(showAll ? films : films.slice(0, SHOWN)).map((film) => (
                <li key={film.id}>
                  <Link to={itemPath(film)}>
                    <span>{yearOf(film) || "TBA"}</span>
                    <strong>{titleOf(film)}</strong>
                    <span className="quiet">{film.character}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {!showAll && films.length > SHOWN && (
              <button className="button more" onClick={() => setShowAll(true)}>
                Show all {films.length} films
              </button>
            )}
          </section>
        )}
      </div>
    </article>
  );
}
