const slug = (text) =>
  text
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const titleOf = (item) => item.title || item.name;
export const releaseOf = (item) => item.release_date || item.first_air_date || "";
export const yearOf = (item) => releaseOf(item).slice(0, 4);

export const genrePath = (name) => `/genre/${slug(name)}`;
export const sameSlug = (name, param) => slug(name) === slug(param || "");

// The id comes first so a page can be reloaded or shared.
export const itemPath = (item, type = "movie") =>
  `/${type === "tv" ? "tv-shows" : "movies"}/${item.id}-${slug(titleOf(item))}`.replace(/-$/, "");

export const idFrom = (param = "") => param.match(/^\d+(?=-|$)/)?.[0] ?? null;

export const formatDate = (iso, options = { day: "numeric", month: "long", year: "numeric" }) =>
  iso ? new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", options) : "";

export const isoDay = (offset = 0) => {
  const day = new Date();
  day.setDate(day.getDate() + offset);
  const pad = (n) => String(n).padStart(2, "0");
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
};

// A score from a handful of votes says nothing, so it is left out.
export const scoreOf = (item) =>
  item.vote_count >= 20 ? item.vote_average.toFixed(1) : null;

export const runtime = (minutes) => {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(" ");
};
