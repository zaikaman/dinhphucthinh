import { Schema } from "@once-ui-system/core";
import { home, about, person, baseURL } from "@/resources";
import { getPosts } from "@/utils/utils";
import { Flight } from "@/components/flight";

export default function Home() {
  const projects = getPosts(["src", "app", "work", "projects"])
    .sort((a, b) => b.metadata.publishedAt.localeCompare(a.metadata.publishedAt))
    .map(({ slug, metadata }) => {
      const [name, subject] = metadata.title.split(" - ");
      return {
        slug,
        name,
        subject,
        year: metadata.publishedAt.slice(0, 4),
        image: metadata.images[0],
      };
    });
  return (
    <>
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={home.path}
        title={home.title}
        description={home.description}
        image={home.image}
        author={{ name: person.name, url: baseURL + about.path, image: baseURL + person.avatar }}
      />
      <Flight projects={projects} />
    </>
  );
}
