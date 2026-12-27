import { useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { image, useTMDB } from "../api/tmdb";
import { movieGenres } from "../api/genres";
import { formatDate, genrePath, idFrom, releaseOf, runtime, scoreOf, titleOf, yearOf } from "../api/format";
import Poster from "../components/Poster";
import Status from "../components/Status";
import { useLiked } from "../components/Liked";
import usePageTitle from "../components/usePageTitle";
import useStored from "../useStored";

function Trailer({ videos, title }) {
  const dialog = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const trailer = videos.find((v) => v.site === "YouTube" && v.type === "Trailer");
  if (!trailer) return null;

  const open = () => {
    setIsOpen(true);
    dialog.current.showModal();
  };

  return (
    <>
      <button className="button button-solid" onClick={open}>Watch trailer</button>
      <dialog
        ref={dialog}
        className="trailer"
        aria-label={`Trailer for ${title}`}
        onClose={() => setIsOpen(false)}
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
      >
        <button className="button" onClick={() => dialog.current.close()}>Close</button>
        {isOpen && (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
            title={`Trailer for ${title}`}
            allow="encrypted-media; picture-in-picture; fullscreen"
          />
        )}
      </dialog>
    </>
  );
}

function Cast({ cast }) {
  if (!cast.length) return null;
  return (
    <section>
      <h2>Cast</h2>
      <ul className="cast">
        {cast.slice(0, 12).map((person) => (
          <li key={person.credit_id || person.id}>
            <Link to={`/cast/${person.id}`}>
              {person.profile_path ? (
                <img src={image(person.profile_path, "w185")} alt="" loading="lazy" />
              ) : (
                <span className="no-photo" />
              )}
              <span>
                <strong>{person.name}</strong>
                <span className="quiet">{person.character}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Notes({ type, id }) {
  const [note, setNote] = useStored(`note-${type}-${id}`, "");
  return (
    <section>
      <h2><label htmlFor="note">Your notes</label></h2>
      <textarea
        id="note"
        rows="4"
        placeholder="What did you think?"
        aria-describedby="note-help"
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      <p id="note-help" className="quiet">Saved as you type, in this browser only.</p>
    </section>
  );
}

const plain = (text) => text.replace(/<[^>]+>/g, "").replace(/[*_]{1,3}(?=\S)|(?<=\S)[*_]{1,3}/g, "");

function Reviews({ reviews }) {
  if (!reviews.length) return null;
  return (
    <section>
      <h2>Reviews from TMDB</h2>
      {reviews.slice(0, 3).map((review) => {
        const text = plain(review.content);
        return (
          <article className="review" key={review.id}>
            <h3>{review.author}</h3>
            {text.length < 420 ? (
              <p>{text}</p>
            ) : (
              <details>
                <summary>
                  <span className="review-start">{text.slice(0, 320).replace(/\s+\S*$/, "")}…</span>{" "}
                  <span className="review-more">Read all</span>
                </summary>
                <p>{text}</p>
              </details>
            )}
          </article>
        );
      })}
    </section>
  );
}

const plural = (n, word) => (n ? `${n} ${word}${n === 1 ? "" : "s"}` : null);

/** One film or one TV show. */
export default function TitlePage({ type }) {
  const { slug } = useParams();
  const id = idFrom(slug);
  const { data: item, ...status } = useTMDB(id && `/${type}/${id}`, {
    append_to_response: "credits,videos,reviews",
  });
  const { isLiked, toggle } = useLiked();
  const isTv = type === "tv";
  usePageTitle(item && titleOf(item));

  if (!id) return <Navigate to={isTv ? "/tv-shows" : "/movies"} replace />;
  if (!item) return <Status {...status} what={isTv ? "this show" : "this film"} />;

  const title = titleOf(item);
  const makers = isTv
    ? item.created_by
    : item.credits.crew.filter((person) => person.job === "Director");
  const score = scoreOf(item);
  const liked = isLiked(item.id, type);

  const facts = [
    [isTv ? "First aired" : "Released", formatDate(releaseOf(item))],
    [isTv ? "Created by" : "Directed by", makers.map((person) => person.name).join(", ")],
    ["Length", isTv
      ? [plural(item.number_of_seasons, "season"), plural(item.number_of_episodes, "episode")].filter(Boolean).join(", ")
      : runtime(item.runtime)],
    ["TMDB score", score && `${score} out of 10, from ${item.vote_count.toLocaleString("en-GB")} votes`],
  ].filter(([, value]) => value);

  return (
    <article className="title-page" key={item.id}>
      <header>
        <h1>{title} <span className="year">{yearOf(item)}</span></h1>
      </header>
      <div className="title-poster"><Poster item={item} size="w780" eager /></div>
      <div className="title-body">
        {item.overview && <p className="overview">{item.overview}</p>}
        <div className="actions">
          <Trailer videos={item.videos.results} title={title} />
          <button className="button" aria-pressed={liked} onClick={() => toggle(item, type)}>
            {liked ? "Liked" : "Like"}
          </button>
        </div>
        <dl className="facts">
          {facts.map(([name, value]) => (
            <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
          ))}
          {item.genres.length > 0 && (
            <div>
              <dt>Genre</dt>
              <dd>
                {item.genres.map(({ id: genreId, name }, i) => (
                  <span key={genreId}>
                    {i > 0 && ", "}
                    {movieGenres.some((g) => g.id === genreId)
                      ? <Link to={genrePath(name)}>{name}</Link>
                      : name}
                  </span>
                ))}
              </dd>
            </div>
          )}
        </dl>
        <Cast cast={item.credits.cast} />
        <Notes type={type} id={item.id} />
        <Reviews reviews={item.reviews.results} />
      </div>
    </article>
  );
}
