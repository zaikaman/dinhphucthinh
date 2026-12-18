import { Navigation } from "@/components/flight/Flight";
import flight from "@/components/flight/Flight.module.scss";
import { Example } from "@/components/flight/projects/Example";
import { Atmosphere, Guide } from "@/components/flight/projects/Journey";
import styles from "@/components/flight/projects/Projects.module.scss";
import { projects } from "@/components/flight/projects/catalog";
import { baseURL, person } from "@/resources";
import { formatDate } from "@/utils/formatDate";
import { Column, Meta, Row, Schema } from "@once-ui-system/core";
import { MDXRemote } from "next-mdx-remote/rsc";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaGithub } from "react-icons/fa";
import { FiArrowDown, FiArrowLeft, FiArrowRight, FiArrowUp, FiArrowUpRight } from "react-icons/fi";
import { LuTrophy } from "react-icons/lu";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = projects().find((item) => item.slug === slug);
  if (!post) return {};
  return Meta.generate({
    title: post.title,
    description: post.summary,
    baseURL,
    image: post.cover,
    path: post.href,
  });
}

export default async function Project({ params }: Props) {
  const { slug } = await params;
  const catalog = projects();
  const index = catalog.findIndex((item) => item.slug === slug);
  const post = catalog[index];
  if (!post) notFound();
  const prev = catalog[(index + catalog.length - 1) % catalog.length];
  const next = catalog[(index + 1) % catalog.length];
  const sections = post.content
    .trim()
    .split(/^## /m)
    .filter(Boolean)
    .map((part) => {
      const [title, ...body] = part.split(/\r?\n/);
      return {
        title,
        id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        source: body.join("\n").trim(),
      };
    });
  return (
    <main className={`${flight.flight} ${styles.page}`} id="top">
      <Schema
        as="blogPosting"
        baseURL={baseURL}
        path={post.href}
        title={post.title}
        description={post.summary}
        datePublished={post.publishedAt}
        dateModified={post.publishedAt}
        image={post.cover}
        author={{ name: person.name, url: `${baseURL}/#about`, image: baseURL + person.avatar }}
      />
      <section className={styles.opening} aria-labelledby="project">
        <Navigation projects />
        <Atmosphere cover={post.cover} />
        <Column className={styles.lead}>
          <span className={styles.award}>
            <LuTrophy aria-hidden />
            {post.subtitle}
          </span>
          <h1
            id="project"
            data-length={post.name.length > 11 ? "long" : post.name.length < 9 ? "short" : "medium"}
          >
            {post.name}
          </h1>
          <p>{post.summary}</p>
          <Row vertical="center" className={styles.links}>
            <a href={`#${sections[0].id}`} className={flight.action}>
              Read case study <FiArrowDown aria-hidden />
            </a>
            {post.github && (
              <a href={post.github} aria-label="GitHub repository" target="_blank" rel="noreferrer">
                <FaGithub aria-hidden />
                GitHub <FiArrowUpRight aria-hidden />
              </a>
            )}
            {post.link && post.link !== post.github && (
              <a href={post.link} target="_blank" rel="noreferrer">
                {post.link.includes("dorahacks.io") ? "DoraHacks" : "Live project"}{" "}
                <FiArrowUpRight aria-hidden />
              </a>
            )}
          </Row>
        </Column>
        <Row vertical="center" horizontal="between" className={styles.details}>
          <Row vertical="center" className={styles.credits}>
            {post.team.map((member) => (
              <a key={member.name} href={member.linkedIn} target="_blank" rel="noreferrer">
                <Image src={member.avatar} width={36} height={36} alt="" />
                {member.name}
              </a>
            ))}
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          </Row>
          <nav aria-label="Browse projects">
            <span>
              {String(index + 1).padStart(2, "0")} <i>/</i>{" "}
              {String(catalog.length).padStart(2, "0")}
            </span>
            <Link href={prev.href} aria-label={`Previous project, ${prev.name}`} title={prev.name}>
              <FiArrowLeft />
            </Link>
            <Link href={next.href} aria-label={`Next project, ${next.name}`} title={next.name}>
              <FiArrowRight />
            </Link>
          </nav>
        </Row>
      </section>
      <article className={styles.body} aria-label={`${post.name} case study`}>
        <Guide sections={sections.map(({ id, title }) => ({ id, title }))} />
        <div className={styles.chapters}>
          {sections.map(({ id, title, source }, i) => (
            <section key={id} id={id} aria-labelledby={`${id}-title`}>
              <h2 id={`${id}-title`}>{title}</h2>
              <div className={styles.prose}>
                <MDXRemote source={source} />
              </div>
              {i === 0 && <Example project={post.name} />}
            </section>
          ))}
          {post.github && (
            <a className={styles.source} href={post.github} target="_blank" rel="noreferrer">
              <FaGithub aria-hidden /> GitHub repository <FiArrowUpRight aria-hidden />
            </a>
          )}
        </div>
      </article>
      <footer className={styles.departure}>
        <Link className={styles.next} href={next.href}>
          <Image fill unoptimized src={next.cover} alt="" />
          <span>Next destination</span>
          <strong>
            {next.name} <FiArrowRight aria-hidden />
          </strong>
        </Link>
        <Row horizontal="between" className={styles.return}>
          <Link href="/#all-projects">
            <FiArrowLeft aria-hidden /> All projects
          </Link>
          <a href="#top">
            Back to top <FiArrowUp aria-hidden />
          </a>
        </Row>
      </footer>
    </main>
  );
}
