import { useState } from "react";
import { Link } from "react-router";
import { useTMDB } from "../api/tmdb";
import { genreNames } from "../api/genres";
import { formatDate, isoDay, itemPath, releaseOf, scoreOf, titleOf } from "../api/format";
import GenreIndex from "../components/GenreIndex";
import Poster from "../components/Poster";
import PosterGrid from "../components/PosterGrid";
import Status from "../components/Status";
import usePageTitle from "../components/usePageTitle";
import useStored from "../useStored";

const countries = {
  DK: "Denmark",
  FI: "Finland",
  FR: "France",
  DE: "Germany",
  IE: "Ireland",
  NL: "the Netherlands",
  NO: "Norway",
  ES: "Spain",
  SE: "Sweden",
  GB: "the UK",
  US: "the US",
};

const shortDate = { day: "numeric", month: "short" };

function NowShowing({ region }) {
  const { data, ...status } = useTMDB("/movie/now_playing", { region, page: 1 });
  const [activeId, setActiveId] = useState(null);

  if (!data) return <Status {...status} what="this week’s films" />;
  if (!data.results.length) return <p className="status">TMDB has no films listed for this country right now.</p>;

  const films = data.results.slice(0, 12);
  const active = films.find((film) => film.id === activeId) || films[0];

  return (
    <div className="programme">
      <ol className="listing">
        {films.map((film) => (
          <li key={film.id} className={film === active ? "is-active" : undefined}>
            <Link
              to={itemPath(film)}
              onMouseEnter={() => setActiveId(film.id)}
              onFocus={() => setActiveId(film.id)}
            >
              <Poster item={film} size="w154" />
              <span className="listing-title">{titleOf(film)}</span>
              <span className="listing-genre">{genreNames(film.genre_ids).slice(0, 2).join(", ")}</span>
              <span className="listing-date">since {formatDate(releaseOf(film), shortDate)}</span>
              <span className="listing-score">
                {scoreOf(film) && <><span className="visually-hidden">TMDB score </span>{scoreOf(film)}</>}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <div className="showcase" aria-hidden="true">
        <Poster key={active.id} item={active} size="w780" eager />
        <p>{active.overview}</p>
      </div>
    </div>
  );
}

function OpeningSoon({ region }) {
  const { data, ...status } = useTMDB("/discover/movie", {
    region,
    "release_date.gte": isoDay(1),
    "release_date.lte": isoDay(35),
    with_release_type: "2|3",
    sort_by: "popularity.desc",
  });

  if (!data) return <Status {...status} what="upcoming films" />;

  const days = {};
  data.results
    .filter((film) => film.release_date > isoDay())
    .forEach((film) => (days[film.release_date] ||= []).push(film));
  const dates = Object.keys(days).sort();

  if (!dates.length) return <p className="status">No release dates announced for the next five weeks.</p>;

  return (
    <dl className="diary">
      {dates.map((date) => (
        <div key={date}>
          <dt>{formatDate(date, { weekday: "long", day: "numeric", month: "long" })}</dt>
          {days[date].map((film) => (
            <dd key={film.id}>
              <Link to={itemPath(film)}>
                <Poster item={film} size="w154" />
                <span className="diary-title">{titleOf(film)}</span>
                <span className="quiet">{genreNames(film.genre_ids).slice(0, 2).join(", ")}</span>
              </Link>
            </dd>
          ))}
        </div>
      ))}
    </dl>
  );
}

function OnTv() {
  const { data, ...status } = useTMDB("/tv/on_the_air", { page: 1 });
  if (!data) return <Status {...status} what="TV shows" />;
  return <PosterGrid items={data.results.slice(0, 8)} type="tv" />;
}

const localRegion = () => {
  const region = navigator.language?.split("-")[1];
  return countries[region] ? region : "SE";
};

export default function HomePage() {
  usePageTitle();
  const [region, setRegion] = useStored("region", localRegion());

  return (
    <>
      <section>
        <h1 className="opening-line">
          In cinemas in{" "}
          <select aria-label="Country" value={region} onChange={(e) => setRegion(e.target.value)}>
            {Object.entries(countries).map(([code, name]) => (
              <option key={code} value={code}>{name}</option>
            ))}
          </select>
        </h1>
        <NowShowing key={region} region={region} />
      </section>

      <section>
        <h2>Opening soon</h2>
        <OpeningSoon region={region} />
      </section>

      <section>
        <div className="section-head">
          <h2>New TV episodes this week</h2>
          <Link to="/tv-shows">All TV shows</Link>
        </div>
        <OnTv />
      </section>

      <section>
        <h2>Films by genre</h2>
        <GenreIndex />
      </section>
    </>
  );
}
