import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from "react-router";
import useStored from "../useStored";

const links = [
  { to: "/movies", name: "Films" },
  { to: "/tv-shows", name: "TV" },
  { to: "/genres", name: "Genres" },
  { to: "/liked", name: "Liked" },
];

function Search() {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const current = pathname === "/search-results" ? params.get("q") || "" : "";
  const [text, setText] = useState(current);

  useEffect(() => setText(current), [current]);

  const submit = (event) => {
    event.preventDefault();
    if (text.trim()) navigate(`/search-results?q=${encodeURIComponent(text.trim())}`);
  };

  return (
    <form className="search" role="search" onSubmit={submit}>
      <input
        type="search"
        aria-label="Search for a film"
        placeholder="Search for a film"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit">Search</button>
    </form>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const [isDark, setIsDark] = useStored("isDarkMode", false);

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  }, [isDark]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <header className="masthead">
        <Link to="/" className="wordmark">StreamVibe</Link>
        <nav aria-label="Main">
          {links.map(({ to, name }) => (
            <NavLink key={to} to={to}>{name}</NavLink>
          ))}
        </nav>
        <Search />
        <button className="lights" onClick={() => setIsDark(!isDark)}>
          {isDark ? "Lights up" : "Lights down"}
        </button>
      </header>
      <main id="content">
        <Outlet />
      </main>
      <footer className="footer">
        <p>
          StreamVibe is a place to look films up. It doesn’t stream anything, and there is no
          account to make: your liked films and notes stay in this browser.
        </p>
        <p>
          Film data and images come from <a href="https://www.themoviedb.org/">TMDB</a>. This
          product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
        <p>
          Built by Odai. <a href="https://github.com/odai-dh/StremVibe">Code on GitHub</a>
        </p>
      </footer>
    </>
  );
}
