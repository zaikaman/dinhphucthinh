"use client";

import Image from "next/image";
import { type ReactNode, createContext, useContext, useEffect, useRef, useState } from "react";
import { FiArrowUpRight, FiMapPin, FiPause, FiPlay } from "react-icons/fi";
import styles from "./Flight.module.scss";

function useMotion() {
  const [moving, setMoving] = useState<boolean | null>(null);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMoving(!media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return [moving, setMoving] as const;
}

const MotionContext = createContext<ReturnType<typeof useMotion> | null>(null);

export function MotionProvider({ children }: { children: ReactNode }) {
  const motion = useMotion();
  return <MotionContext.Provider value={motion}>{children}</MotionContext.Provider>;
}

export function useFlightMotion() {
  const motion = useContext(MotionContext);
  if (!motion) throw new Error("MotionProvider missing");
  return motion;
}

export function Airplane() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [moving, setMoving] = useFlightMotion();
  const [available, setAvailable] = useState(true);
  useEffect(() => {
    if (!moving) return;
    let active = true;
    let dispose: (() => void) | undefined;
    import("./scene")
      .then(({ startFlight }) => {
        if (!active || !canvas.current || !trigger.current) return;
        dispose = startFlight(canvas.current, trigger.current);
        if (!dispose) setAvailable(false);
      })
      .catch(() => setAvailable(false));
    return () => {
      active = false;
      dispose?.();
      if (trigger.current) trigger.current.hidden = true;
    };
  }, [moving]);
  return (
    <>
      <button
        type="button"
        hidden
        ref={trigger}
        className={styles.roll}
        aria-label="Roll the biplane"
      >
        <span>
          Roll me!
          <svg width="64" height="44" viewBox="0 0 64 44" fill="none" aria-hidden="true">
            <path
              d="M61 2C57 24 34 35 5 32M17 22 4 32l14 9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>
      <span className={styles.still} aria-hidden />
      <canvas className={styles.aircraft} ref={canvas} aria-hidden />
      {available && (
        <button
          type="button"
          className={styles.motion}
          onClick={() => setMoving(!moving)}
          aria-label={moving ? "Pause flight animation" : "Play flight animation"}
          title={moving ? "Pause flight animation" : "Play flight animation"}
        >
          {moving ? <FiPause /> : <FiPlay />}
        </button>
      )}
    </>
  );
}

export function Location({ zone }: { zone: string }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-GB", {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
    });
    const update = () => setTime(clock.format(new Date()));
    update();
    const interval = setInterval(update, 10000);
    return () => clearInterval(interval);
  }, [zone]);
  return (
    <span className={styles.location}>
      <FiMapPin aria-hidden /> Ho Chi Minh City, VN <time>{time}</time>
    </span>
  );
}

// A filtered breeze and a slow sequence of bell tones. No autoplay or remote audio.
function ambience() {
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.setValueAtTime(0, context.currentTime);
  master.gain.linearRampToValueAtTime(0.23, context.currentTime + 1.2);
  master.connect(context.destination);
  const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
  const noise = buffer.getChannelData(0);
  for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;
  const wind = context.createBufferSource();
  wind.buffer = buffer;
  wind.loop = true;
  const filter = context.createBiquadFilter();
  filter.frequency.value = 480;
  wind.connect(filter).connect(master);
  wind.start();
  let index = 0;
  function chime() {
    const now = context.currentTime;
    const tone = context.createOscillator();
    tone.frequency.value = [392, 587.33, 783.99, 880, 659.25, 587.33, 440, 329.63][index++ % 8];
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.17, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 5);
    tone.connect(gain).connect(master);
    tone.start();
    tone.stop(now + 5);
  }
  chime();
  const timer = setInterval(chime, 2700);
  return () => {
    clearInterval(timer);
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setTargetAtTime(0, context.currentTime, 0.04);
    setTimeout(() => context.close(), 220);
  };
}

export function Sound() {
  const [enabled, setEnabled] = useState(false);
  const stop = useRef<() => void>(undefined);
  useEffect(() => () => stop.current?.(), []);
  return (
    <button
      type="button"
      className={styles.sound}
      aria-pressed={enabled}
      aria-label="Ambient sound"
      onClick={() => {
        stop.current?.();
        stop.current = enabled ? undefined : ambience();
        setEnabled(!enabled);
      }}
    >
      <span className={styles.wave} aria-hidden>
        {[7, 14, 22, 11, 17, 8].map((h) => (
          <i key={h} style={{ height: h }} />
        ))}
      </span>
      Sound {enabled ? "on" : "off"}
    </button>
  );
}

export type Project = { slug: string; name: string; subject: string; year: string; image: string };

export function ProjectIndex({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState("");
  const shown = projects.filter((p) =>
    `${p.name} ${p.subject}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className={styles.index} aria-labelledby="all-projects">
      <h2 id="all-projects">All projects</h2>
      <input
        aria-label="Find a project"
        type="search"
        placeholder="Find a project"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul>
        {shown.map((p) => (
          <li key={p.slug}>
            <a href={`/work/${p.slug}`}>
              <Image src={p.image} width={120} height={68} alt="" />
              <strong>{p.name}</strong>
              <span>{p.subject}</span>
              <time>{p.year}</time>
              <FiArrowUpRight aria-hidden />
            </a>
          </li>
        ))}
      </ul>
      {!shown.length && (
        <output>
          No matching projects.{" "}
          <button type="button" onClick={() => setQuery("")}>
            Show all
          </button>
        </output>
      )}
    </section>
  );
}
