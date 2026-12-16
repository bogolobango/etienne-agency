import { useEffect } from "react";
import { useLocation } from "wouter";

export function ScrollToTop() {
  const [path] = useLocation();
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return;
    }

    // Home is lazy-loaded, and charts below the fold change page height
    // after the first paint. Keep the hash target aligned until layout settles
    // or the visitor scrolls on their own.
    const id = decodeURIComponent(hash.replace(/^#/, ""));
    let cancelled = false;
    let userMoved = false;
    const markUser = () => {
      userMoved = true;
    };
    const onKey = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
        userMoved = true;
      }
    };
    window.addEventListener("wheel", markUser, { passive: true });
    window.addEventListener("touchmove", markUser, { passive: true });
    window.addEventListener("keydown", onKey);

    const scroll = () => {
      if (cancelled || userMoved) return;
      const el = document.getElementById(id);
      if (!el) return;
      // "instant" overrides html { scroll-behavior: smooth }, which would
      // restart on every retry and never land. scrollIntoView honors the
      // page's scroll-padding-top so the sticky header does not cover the target.
      el.scrollIntoView({ block: "start", behavior: "instant" });
    };

    scroll();
    const timer = window.setInterval(scroll, 200);
    const observer = new ResizeObserver(scroll);
    observer.observe(document.documentElement);
    const stop = window.setTimeout(() => {
      window.clearInterval(timer);
      observer.disconnect();
    }, 4000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.clearTimeout(stop);
      observer.disconnect();
      window.removeEventListener("wheel", markUser);
      window.removeEventListener("touchmove", markUser);
      window.removeEventListener("keydown", onKey);
    };
  }, [path]);
  return null;
}
