# StreamVibe

A site for looking up films. It opens on what is showing in cinemas in the country you pick,
followed by what opens in the next five weeks. You can also browse popular films and TV shows,
search, and read about the people in them.

It doesn't stream anything. Film data comes from [TMDB](https://www.themoviedb.org/).

## Run it

You need a free TMDB API key.

```bash
git clone https://github.com/odai-dh/StremVibe
cd StremVibe
npm install --legacy-peer-deps
cp .env.example .env   # then fill in your TMDB token or key
npm start
```

`npm run build` makes the production version in `build/`. Create React App puts the key in the
built JavaScript, so use one that is only for this site.

## How it is put together

- `src/api/tmdb.js` has `useTMDB`, the one hook every page loads its data with.
- `src/pages` has a file per page, except the poster-grid pages, which share `CataloguePages.jsx`.
- `src/index.css` has all the styling. There are two colours; "Lights down" swaps them.
- Liked titles, notes, the theme and the chosen country are kept in the browser's `localStorage`.

This product uses the TMDB API but is not endorsed or certified by TMDB.
