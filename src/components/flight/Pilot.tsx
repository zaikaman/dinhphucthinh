"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  FiArrowUpRight,
  FiDownload,
  FiPlus,
  FiX,
  FiSun,
  FiMoon,
  FiChevronRight,
  FiFolder,
  FiArrowDown,
} from "react-icons/fi";
import { about, person } from "@/resources";
import { type Project, useFlightMotion } from "./Controls";
import { updateApproach } from "./descent";
import styles from "./Pilot.module.scss";

const areas = { story: "My story", stack: "Tech stack", awards: "Awards" };
export type Area = keyof typeof areas;

function Notebook() {
  return (
    <article className={styles.story}>
      <figure>
        <Image src={person.avatar} alt={person.name} width={380} height={380} />
        <figcaption>Thinh Dinh</figcaption>
      </figure>
      <section>
        <h3 id="object-title">My story</h3>
        <p>
          I was born in 2004 and live in Ho Chi Minh City. I’m studying software engineering at{" "}
          {about.studies.institutions[0].name}.
        </p>
        <p>
          My favorite projects start at hackathons. I like working on both sides of a product, from
          the controls a player taps to the code that decides when a move counts.
        </p>
        <p>I speak {person.languages?.join(" and ")}.</p>
        <a href="/thinhdinh_resume.pdf" download>
          Download résumé <FiDownload aria-hidden />
        </a>
      </section>
    </article>
  );
}

const files = [
  {
    name: "Web",
    tools:
      "TypeScript, JavaScript, React, Next.js, Node.js, SQL, PostgreSQL, Supabase, Cloudflare R2",
    use: "I built ClashX with a Next.js frontend and FastAPI services. Background workers keep trading bots running after the browser closes.",
  },
  {
    name: "AI",
    tools: "Python, Gemini, ADK-TS, GitHub MCP, LLM orchestration",
    use: "For Narrato, I extract a character guide before generating illustrations. Each new scene can refer back to the same cast.",
  },
  {
    name: "Design",
    tools: "Figma, HTML, CSS, Tailwind CSS, Framer Motion",
    use: "In LegalEagle, I paired color-coded contract redlines with plain-language explanations so readers can see why a clause was flagged.",
  },
];

function Laptop() {
  const [file, setFile] = useState(0);
  return (
    <article className={styles.stack}>
      <h3 id="object-title">Tech stack</h3>
      <nav aria-label="Skill areas">
        {files.map((f, i) => (
          <button type="button" key={f.name} aria-pressed={i === file} onClick={() => setFile(i)}>
            <FiFolder aria-hidden />
            {f.name}
          </button>
        ))}
      </nav>
      <section aria-live="polite">
        <h4>{about.technical.skills[file].title}</h4>
        <p>{files[file].tools}</p>
        <p>{files[file].use}</p>
      </section>
    </article>
  );
}

function Trophies({ projects }: { projects: Project[] }) {
  return (
    <article className={styles.awards}>
      <h3 id="object-title">Hackathon awards</h3>
      {about.work.experiences.map(({ company, role, timeframe, achievements }) => {
        const project = projects.find((p) => p.name === company);
        return (
          <details key={company} name="award">
            <summary>
              <FiChevronRight aria-hidden />
              <strong>{company}</strong>
              <time>{timeframe}</time>
              <span>{role}</span>
            </summary>
            {achievements.map((item, i) => (
              <p key={company + String(i)}>{item}</p>
            ))}
            {project && (
              <a href={`/work/${project.slug}`}>
                Read case study <FiArrowUpRight aria-hidden />
              </a>
            )}
          </details>
        );
      })}
    </article>
  );
}

export function Pilot({ projects }: { projects: Project[] }) {
  const [moving] = useFlightMotion();
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [area, setArea] = useState<Area | null>(null);
  const [lit, setLit] = useState(true);
  const [ready, setReady] = useState<boolean | null>(null);
  const [hover, setHover] = useState<Area | null>(null);

  useEffect(() => {
    const node = section.current;
    if (!node) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    // Don't pay for a second WebGL scene until the desk is close.
    const load = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        load.disconnect();
        node.setAttribute("data-near", "");
        import("./workspace")
          .then(({ mountDesk }) => {
            if (cancelled || !canvas.current) return;
            dispose = mountDesk(node, canvas.current, setReady);
            if (!dispose) setReady(false);
          })
          .catch(() => setReady(false));
      },
      { rootMargin: "125% 0px" },
    );
    load.observe(node);
    return () => {
      cancelled = true;
      load.disconnect();
      dispose?.();
    };
  }, []);

  useEffect(() => {
    const node = section.current;
    const screen = canvas.current;
    if (ready || moving === null || !node || !screen) return;
    const sync = () => updateApproach(node, screen.clientHeight);
    const resize = new ResizeObserver(sync);
    resize.observe(screen);
    window.addEventListener("scroll", sync, { passive: true });
    sync();
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", sync);
    };
  }, [ready, moving]);

  function open(key: Area) {
    setArea(key);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }

  return (
    <section
      id="descent"
      ref={section}
      aria-labelledby="pilot-title"
      className={styles.approach}
      data-moving={moving}
      data-ready={ready ?? false}
      data-lit={lit}
      data-hover={hover}
      data-open={area}
    >
      <span id="about" className={styles.anchor} aria-hidden />
      <section
        className={styles.studio}
        aria-label="Thinh’s desk"
        onFocusCapture={(e) => {
          if (
            e.target.matches(":focus-visible") &&
            !e.target.matches("[href='#about']") &&
            section.current?.dataset.descending === "true"
          ) {
            document.getElementById("about")?.scrollIntoView({ behavior: "instant" });
          }
        }}
      >
        <span aria-hidden className={styles.room} />
        <span aria-hidden className={styles.poster} />
        <canvas ref={canvas} className={styles.desk} aria-hidden />
        <header className={styles.intro}>
          <h2 id="pilot-title">Meet the pilot</h2>
          <p>
            I’m Thinh, a software engineer in Ho Chi Minh City. I build AI tools, web apps, and
            games.
          </p>
          <a download href="/thinhdinh_resume.pdf">
            Résumé <FiDownload aria-hidden />
          </a>
        </header>
        <nav className={styles.objects} aria-label="Explore my desk">
          {(Object.keys(areas) as Area[]).map((key) => (
            <button
              key={key}
              type="button"
              data-object={key}
              aria-haspopup="dialog"
              onClick={() => open(key)}
              onPointerEnter={() => setHover(key)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(key)}
              onBlur={() => setHover(null)}
            >
              <span>
                <FiPlus aria-hidden />
                {areas[key]}
              </span>
            </button>
          ))}
        </nav>
        {ready && (
          <button
            className={styles.lamp}
            aria-label="Desk lamp"
            title="Desk lamp"
            aria-pressed={lit}
            type="button"
            onClick={() => setLit(!lit)}
          >
            {lit ? <FiSun /> : <FiMoon />}
          </button>
        )}
        <a href="#about" className={styles.descend}>
          Down to my desk <FiArrowDown aria-hidden />
        </a>
        <span className={styles.sky} aria-hidden />
        <span className={styles.leftCloud} aria-hidden />
        <span className={styles.rightCloud} aria-hidden />
        <span className={styles.nearCloud} aria-hidden />
      </section>
      <dialog
        aria-labelledby="object-title"
        ref={dialog}
        className={styles.detail}
        data-area={area}
        onClose={() => {
          setArea(null);
          setHover(null);
        }}
        onPointerDown={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <button
          type="button"
          aria-label="Back to desk"
          className={styles.close}
          onClick={() => dialog.current?.close()}
        >
          <FiX />
        </button>
        {area === "story" && <Notebook />}
        {area === "stack" && <Laptop />}
        {area === "awards" && <Trophies projects={projects} />}
      </dialog>
    </section>
  );
}
