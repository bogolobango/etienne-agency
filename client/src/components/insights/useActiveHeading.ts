import { useEffect, useState } from "react";

/** Highlights the heading that has reached the top of the reading column. */
export function useActiveHeading(ids: readonly string[]): string {
  const key = ids.join("|");
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const list = key ? key.split("|") : [];
    if (list.length === 0) return;

    const update = () => {
      const line = Math.max(168, Math.min(260, window.innerHeight * 0.34));
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 32;

      if (atBottom) {
        setActiveId(list[list.length - 1]);
        return;
      }

      let current = "";
      for (const id of list) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= line) current = id;
      }
      setActiveId(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [key]);

  return activeId;
}
