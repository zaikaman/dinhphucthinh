import { getPosts } from "@/utils/utils";

export function projects() {
  return getPosts(["src", "app", "work", "projects"])
    .sort((a, b) => b.metadata.publishedAt.localeCompare(a.metadata.publishedAt))
    .map(({ metadata, slug, content }) => ({
      ...metadata,
      slug,
      content,
      name: metadata.title.split(" - ")[0],
      cover: metadata.images[0],
      href: `/work/${slug}`,
    }));
}
