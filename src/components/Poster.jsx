import { image } from "../api/tmdb";
import { titleOf } from "../api/format";

/** The title is always written next to a poster, so the image itself is decorative. */
export default function Poster({ item, size = "w342", eager }) {
  const src = image(item.poster_path, size);
  return src ? (
    <img className="poster" src={src} alt="" loading={eager ? undefined : "lazy"} />
  ) : (
    <span className="poster poster-missing" aria-hidden="true">{titleOf(item)}</span>
  );
}
