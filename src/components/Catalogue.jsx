import { useState } from "react";
import { useTMDB } from "../api/tmdb";
import PosterGrid from "./PosterGrid";
import Status from "./Status";

function Page({ path, params, type, page, what, isLast, onMore }) {
  const { data, ...status } = useTMDB(path, { ...params, page });
  if (!data) return <Status {...status} what={what} />;
  if (!data.results.length) return <p className="status">Nothing found.</p>;
  return (
    <>
      <PosterGrid items={data.results} type={type} />
      {isLast && page < data.total_pages && (
        <button className="button more" onClick={onMore}>Show more</button>
      )}
    </>
  );
}

/** Posters from one TMDB list, a page at a time. Give it a `key` when the list changes. */
export default function Catalogue({ path, params, type, what }) {
  const [pages, setPages] = useState(1);
  return Array.from({ length: pages }, (_, i) => (
    <Page
      key={i}
      page={i + 1}
      isLast={i + 1 === pages}
      onMore={() => setPages(pages + 1)}
      {...{ path, params, type, what }}
    />
  ));
}
