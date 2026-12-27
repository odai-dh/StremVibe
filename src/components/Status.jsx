/** What a section shows while it has no data. */
export default function Status({ error, retry, loading, what }) {
  if (loading) return <p className="status" role="status">Loading {what}…</p>;
  if (!error) return null;
  return (
    <div className="status" role="alert">
      <p>
        {error.status === 401
          ? "TMDB didn’t accept this site’s API key, so there is nothing to show."
          : `Couldn’t load ${what}. TMDB may be down, or you may be offline.`}
      </p>
      {error.status !== 401 && <button className="button" onClick={retry}>Try again</button>}
    </div>
  );
}
