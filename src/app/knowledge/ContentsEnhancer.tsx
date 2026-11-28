"use client";

import { useEffect } from "react";

// The server-rendered contents list works on its own; this opens it beside the
// article on wide screens and marks the section being read.
export function ContentsEnhancer({ slug }: { slug: string }) {
  useEffect(() => {
    const nav = document.querySelector(".knowledge-toc");
    const details = nav?.querySelector("details");
    if (!nav || !details) return;

    const wide = window.matchMedia("(min-width: 1100px)");
    const syncOpen = () => { details.open = wide.matches; };
    const closeAfterJump = (event: Event) => {
      if (wide.matches || !(event.target instanceof Element)) return;
      const link = event.target.closest("a");
      if (!link) return;
      // Collapse before scrolling, or the target moves up while the browser heads for it.
      details.open = false;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      history.pushState(history.state, "", link.hash);
      target.scrollIntoView();
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    };
    const links = [...nav.querySelectorAll<HTMLAnchorElement>("a[href^='#']")];
    const headings = links.flatMap((link) => document.getElementById(link.hash.slice(1)) ?? []);
    let frame = 0;
    const markCurrent = () => {
      frame = 0;
      const line = Math.min(window.innerHeight * 0.3, 240);
      let current = -1;
      headings.forEach((heading, index) => {
        if (heading.getBoundingClientRect().top <= line) current = index;
      });
      links.forEach((link) => {
        const active = current >= 0 && link.hash === `#${headings[current].id}`;
        if (active === link.hasAttribute("aria-current")) return;
        if (!active) return link.removeAttribute("aria-current");
        link.setAttribute("aria-current", "location");
        // Keep a long list following the reader without scrolling the page.
        const offset = link.getBoundingClientRect().top - details.getBoundingClientRect().top;
        if (offset < 0 || offset > details.clientHeight - 48) details.scrollTop += offset - details.clientHeight / 2;
      });
    };
    const onScroll = () => { frame ||= requestAnimationFrame(markCurrent); };

    syncOpen();
    markCurrent();
    wide.addEventListener("change", syncOpen);
    nav.addEventListener("click", closeAfterJump);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      wide.removeEventListener("change", syncOpen);
      nav.removeEventListener("click", closeAfterJump);
      window.removeEventListener("scroll", onScroll);
    };
  }, [slug]);

  return null;
}
