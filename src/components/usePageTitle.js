import { useEffect } from "react";

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} – StreamVibe` : "StreamVibe – what’s on at the cinema";
  }, [title]);
}
