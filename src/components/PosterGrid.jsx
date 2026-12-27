import { Link } from "react-router";
import Poster from "./Poster";
import { itemPath, titleOf, yearOf } from "../api/format";

export default function PosterGrid({ items, type }) {
  return (
    <ul className="poster-grid">
      {items.map((item) => (
        <li key={`${item.type || type}-${item.id}`}>
          <Link to={itemPath(item, item.type || type)}>
            <Poster item={item} />
            <span className="poster-title">{titleOf(item)}</span>
            <span className="quiet">{yearOf(item)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
