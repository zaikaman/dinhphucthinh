import { person, social } from "@/resources";
import { Column, Row } from "@once-ui-system/core";
import Image from "next/image";
import Link from "next/link";
import { FiArrowDown, FiArrowUp, FiArrowUpRight } from "react-icons/fi";
import { Airplane, Location, MotionProvider, type Project, ProjectIndex, Sound } from "./Controls";
import "./font.css";
import "@fontsource/caveat/latin-500.css";
import styles from "./Flight.module.scss";
import { Pilot } from "./Pilot";

const selections = [
  {
    name: "Narrato",
    award: "First place · Shov’s Coding Challenge",
    story:
      "Could a single prompt become a picture book? I built a pipeline that keeps characters consistent across illustrations, pairs each scene with narration, and exports the book as a PDF.",
  },
  {
    name: "KaspaClash",
    award: "Third place & Best Beginner Project · Kaspathon",
    story:
      "A fighting game gave me a different timing problem. I tied each move to a real Kaspa confirmation so both players see the same result.",
  },
  {
    name: "VibeLaunch AI",
    award: "First place in two tracks · HackOnVibe",
    story:
      "Once an app is ready, how do you get it in front of people? I built a tool that turns a release tag into a narrated video, localized store copy, and links that open the right app.",
  },
  {
    name: "DreamPulse",
    award: "Top 10 · Somnia Hackathon",
    story:
      "How much control should a trading agent have? I put spending limits in the smart account itself, then tested four agents across more than 1,400 fills on Somnia’s testnet.",
  },
];

export function Navigation({ projects = false }: { projects?: boolean }) {
  return (
    <Row as="header" horizontal="between" vertical="center" className={styles.header}>
      <a className={styles.logo} href={projects ? "/" : "#home"} aria-label="Thinh Dinh home">
        <svg viewBox="0 0 81 42" width="70" fill="currentColor">
          <title>Thinh Dinh</title>
          <path d="M9 3h37l-3 10H31l-8 26H11l8-26H6zM49 3h13c13 0 20 7 16 20-3 10-12 16-24 16H33l7-23h12l-4 13h7c6 0 10-3 11-8 2-6-1-8-7-8H46z" />
        </svg>
      </a>
      <nav aria-label="Portfolio">
        <a href={projects ? "/#all-projects" : "#work"}>{projects ? "All projects" : "Work"}</a>
        <a href="/#about">About</a>
        <a className={styles.contactLink} href="/#contact">
          Contact <FiArrowUpRight aria-hidden />
        </a>
      </nav>
    </Row>
  );
}

function Departure() {
  return (
    <section id="home" className={styles.hero} aria-label="Introduction">
      <Navigation />
      <Column className={styles.intro}>
        <h1 className="ts-title">{person.name}</h1>
        <p>{person.role}</p>
        <a className={`ts-button ${styles.action}`} href="#work">
          Explore work <FiArrowDown aria-hidden />
        </a>
      </Column>
      <Airplane />
      <Location zone={person.location} />
      <a href="#work" className={styles.scroll}>
        <span aria-hidden />
        Scroll to fly
      </a>
      <Sound />
    </section>
  );
}

function Journey({ projects }: { projects: Project[] }) {
  return (
    <section id="work" className={styles.journey} aria-labelledby="selected">
      <h2 id="selected">Selected work</h2>
      {selections.map(({ name, award, story }, index) => {
        const project = projects.find((item) => item.name === name);
        if (!project) return null;
        return (
          <section className={styles.stop} data-stop key={name}>
            <Link className={styles.postcard} href={`/work/${project.slug}`}>
              <Image
                alt=""
                width="1376"
                height="768"
                sizes="(max-width:760px) 86vw, 40vw"
                src={project.image}
              />
              <Row vertical="center" horizontal="between" fillWidth>
                <h3>{name}</h3>
                <FiArrowUpRight aria-hidden />
              </Row>
              <p>{story}</p>
              <span>{award}</span>
            </Link>
            {index < selections.length - 1 && (
              <svg
                aria-hidden="true"
                className={styles.trail}
                viewBox="0 0 500 300"
                preserveAspectRatio="none"
              >
                <path
                  d="M467 0 C500 190 105 78 219 129 C346 185 18 117 33 300"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeDasharray="7 10"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}
          </section>
        );
      })}
    </section>
  );
}

export function Flight({ projects }: { projects: Project[] }) {
  return (
    <MotionProvider>
      <main className={styles.flight}>
        <Departure />
        <Journey projects={projects} />
        <ProjectIndex projects={projects} />
        <Pilot projects={projects} />
        <section id="contact" className={styles.contact}>
          <h2>Let’s talk</h2>
          <a href={`mailto:${person.email}`}>
            {person.email} <FiArrowUpRight aria-hidden />
          </a>
          <nav aria-label="Social profiles">
            {social
              .filter((s) => s.name !== "Email")
              .map((s) => (
                <a key={s.name} href={s.link}>
                  {s.name}
                </a>
              ))}
          </nav>
          <a href="#home">
            Back to top <FiArrowUp aria-hidden />
          </a>
        </section>
      </main>
    </MotionProvider>
  );
}
