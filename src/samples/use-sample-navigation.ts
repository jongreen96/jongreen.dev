import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

function currentPage() {
  return window.location.pathname + window.location.search;
}

export function useSampleNavigation(base: string) {
  const [page, setPage] = useState(currentPage);

  useEffect(() => {
    // Commit the destination before the browser restores scroll on Back or Forward.
    function restore() {
      flushSync(() => setPage(currentPage()));
    }

    function follow(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;

      const url = new URL(link.href);
      if (url.origin !== location.origin || (url.pathname !== base && !url.pathname.startsWith(base + "/"))) return;
      if (url.hash && url.pathname + url.search === currentPage()) return;

      event.preventDefault();
      if (url.href !== location.href) history.pushState(null, "", url);
      restore();
      document.querySelector("main")?.focus({ preventScroll: true });
      const target = document.getElementById(url.hash.slice(1));
      if (target) target.scrollIntoView();
      else window.scrollTo(0, 0);
    }

    document.addEventListener("click", follow);
    window.addEventListener("popstate", restore);
    return () => {
      document.removeEventListener("click", follow);
      window.removeEventListener("popstate", restore);
    };
  }, [base]);

  return page;
}
