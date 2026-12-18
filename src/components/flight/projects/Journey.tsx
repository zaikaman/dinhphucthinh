"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import styles from "./Projects.module.scss";

const sparks = Array.from({ length: 26 }, (_, i) => i);

export function Atmosphere({ cover }: { cover: string }) {
  const art = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = art.current;
    if (!frame) return;
    const media = matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)");
    function move(event: PointerEvent) {
      if (!media.matches || window.scrollY > window.innerHeight) return;
      frame?.style.setProperty("--x", `${(0.5 - event.clientX / window.innerWidth) * 22}px`);
      frame?.style.setProperty("--y", `${(0.5 - event.clientY / window.innerHeight) * 16}px`);
    }
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div ref={art} className={styles.art} aria-hidden>
      <Image fill priority unoptimized src={cover} alt="" />
      {sparks.map((i) => (
        <i
          key={`spark-${i}`}
          style={{
            left: `${35 + ((i * 37) % 65)}%`,
            top: `${10 + ((i * 23) % 85)}%`,
            animationDelay: `${-i * 0.73}s`,
            animationDuration: `${6 + (i % 5)}s`,
          }}
        />
      ))}
    </div>
  );
}

type Chapter = { id: string; title: string };

export function Guide({ sections }: { sections: Chapter[] }) {
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = nav.current;
    const target = canvas.current;
    if (!el || !target) return;
    const chapters = sections.map(({ id }) => document.getElementById(id));
    const article = el.closest("article");
    if (!article) return;
    const motion = matchMedia(
      "(min-width: 901px) and (min-height: 700px) and (prefers-reduced-motion:no-preference)",
    );
    let model: ReturnType<typeof import("./plane").mountPlane>;
    let disposed = false;
    const sync = () => {
      const rect = article.getBoundingClientRect();
      if (rect.top > innerHeight || rect.bottom < 0) return;
      const current = chapters.reduce(
        (n, chapter, i) =>
          chapter && chapter.getBoundingClientRect().top <= Math.max(110, innerHeight * 0.23)
            ? i
            : n,
        0,
      );
      setActive(current);
      const amount = Math.min(1, Math.max(0, (innerHeight * 0.65 - rect.top) / rect.height));
      el.style.setProperty("--read", String(amount));
      model?.draw(amount);
    };
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (entry.isIntersecting && motion.matches && !model) {
          const { mountPlane } = await import("./plane");
          if (!disposed && motion.matches && !model) {
            model = mountPlane(target);
            sync();
          }
        }
      },
      { rootMargin: "0px" },
    );
    observer.observe(target);
    const refresh = () => {
      observer.unobserve(target);
      observer.observe(target);
    };
    motion.addEventListener("change", refresh);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      disposed = true;
      model?.dispose();
      observer.disconnect();
      motion.removeEventListener("change", refresh);
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [sections]);

  return (
    <nav
      ref={nav}
      className={styles.guide}
      aria-label="Case study sections"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setExpanded(false);
          toggle.current?.focus();
        }
      }}
    >
      <canvas aria-hidden ref={canvas} width={264} height={264} />
      <span>Flight log</span>
      <button
        ref={toggle}
        type="button"
        aria-controls="chapters"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        {sections[active].title}
        <FiChevronDown aria-hidden />
      </button>
      <ol id="chapters" data-open={expanded}>
        {sections.map(({ id, title }, i) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === i ? "location" : undefined}
              onClick={() => setExpanded(false)}
            >
              {title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
