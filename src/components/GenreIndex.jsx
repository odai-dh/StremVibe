import { Link } from "react-router";
import { movieGenres } from "../api/genres";
import { genrePath } from "../api/format";

export default function GenreIndex() {
  return (
    <ul className="genre-index">
      {movieGenres.map(({ id, name }) => (
        <li key={id}><Link to={genrePath(name)}>{name}</Link></li>
      ))}
    </ul>
  );
}
