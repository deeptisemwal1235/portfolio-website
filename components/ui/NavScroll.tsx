"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Lives in the root layout, so it stays mounted across client-side
// navigations. It must re-run on every route change: otherwise the new
// page's .reveal blocks are never observed and stay invisible (opacity 0).
export default function NavScroll() {
  const pathname = usePathname();
  const firstPath = useRef(pathname);

  // Fade-ins are for the first page a visitor lands on. After an in-app
  // navigation, show content straight away: html.no-reveal pins .reveal to its
  // final state. Layout effect, so it applies before the new page paints.
  useLayoutEffect(() => {
    if (pathname !== firstPath.current) document.documentElement.classList.add("no-reveal");
  }, [pathname]);

  useEffect(() => {
    const nav = document.querySelector(".nav");
    if (!nav) return;
    const onScroll = () => {
      if (window.scrollY > 8) nav.classList.add("scrolled");
      else nav.classList.remove("scrolled");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.06 }
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

    document.querySelectorAll<HTMLElement>("[data-year]").forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, [pathname]);
  return null;
}
