import { getCollection } from "astro:content";
import { SITE } from "@/config";
import { languages } from "@/i18n/ui";
import {
  getCollectionName,
  getLangFromUrl,
  getLocalizedPath,
} from "@/i18n/utils";
import { getPath } from "./getPath";
import getPostsByTag from "./getPostsByTag";
import getSortedPosts from "./getSortedPosts";

type Lang = keyof typeof languages;

interface LocalizedPage {
  lang: Lang;
  /** Same page in `lang`, or the closest listing when it has no translation */
  href: string;
  /** Whether the same page exists in `lang` */
  exists: boolean;
}

const isPageNumber = (segment: string) => /^\d+$/.test(segment);

const hasPage = (total: number, page: string | undefined) =>
  Number(page ?? 1) <= Math.max(1, Math.ceil(total / SITE.postPerPage));

async function pageExists(lang: Lang, segments: string[]) {
  const [section, slug, page] = segments;
  if (section === "404") return false;
  if (!slug || (section !== "posts" && section !== "tags")) return true;

  const posts = await getCollection(getCollectionName(lang));

  if (section === "tags") {
    const total = getPostsByTag(posts, slug).length;
    return total > 0 && hasPage(total, page);
  }

  if (segments.length === 2 && isPageNumber(slug)) {
    return hasPage(getSortedPosts(posts).length, slug);
  }

  const path = `/${segments.join("/")}`;
  return posts.some(
    ({ id, filePath, data }) => !data.draft && getPath(id, filePath) === path
  );
}

/** Resolves the current page in every language. */
export async function getLocalizedPages(url: URL): Promise<LocalizedPage[]> {
  const current = getLangFromUrl(url);
  const segments = url.pathname.split("/").filter(Boolean);
  if (segments[0] === current) segments.shift();

  return Promise.all(
    (Object.keys(languages) as Lang[]).map(async lang => {
      const exists = await pageExists(lang, segments);
      const isListed = segments[0] === "posts" || segments[0] === "tags";
      const target = exists ? segments : isListed ? segments.slice(0, 1) : [];
      const path = target.length > 0 ? `/${target.join("/")}/` : "/";
      const href = getLocalizedPath(lang, path);
      return { lang, exists, href: href.endsWith("/") ? href : `${href}/` };
    })
  );
}
