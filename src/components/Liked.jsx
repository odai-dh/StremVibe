import { createContext, useContext } from "react";
import useStored from "../useStored";

const LikedContext = createContext();

// Only what the liked page shows is saved, not the whole TMDB record.
const summary = (item, type) => ({
  id: item.id,
  type,
  title: item.title,
  name: item.name,
  release_date: item.release_date,
  first_air_date: item.first_air_date,
  poster_path: item.poster_path,
});

export function LikedProvider({ children }) {
  const [liked, setLiked] = useStored("liked", []);
  const isLiked = (id, type) => liked.some((l) => l.id === id && l.type === type);
  const toggle = (item, type) =>
    setLiked((all) =>
      all.some((l) => l.id === item.id && l.type === type)
        ? all.filter((l) => !(l.id === item.id && l.type === type))
        : [...all, summary(item, type)]
    );

  return (
    <LikedContext.Provider value={{ liked, isLiked, toggle }}>{children}</LikedContext.Provider>
  );
}

export const useLiked = () => useContext(LikedContext);
