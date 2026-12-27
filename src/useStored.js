import { useCallback, useState } from "react";

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

/** useState that survives a reload. */
export default function useStored(key, fallback) {
  const [value, setValue] = useState(() => read(key, fallback));

  const update = useCallback(
    (next) =>
      setValue((previous) => {
        const resolved = typeof next === "function" ? next(previous) : next;
        try {
          localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // Storage can be full or blocked; the page still works without it.
        }
        return resolved;
      }),
    [key]
  );

  return [value, update];
}
