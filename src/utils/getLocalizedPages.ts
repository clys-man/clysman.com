import { getCollection } from "astro:content";
import { SITE } from "@/config";
import { BLOG_EN_PATH, BLOG_PT_PATH } from "@/content.config";
import { languages } from "@/i18n/ui";
import {
  getCollectionName,
  getLangFromUrl,
  getLocalizedPath,
} from "@/i18n/utils";
import { getPath } from "./getPath";
import getPostsByTag from "./getPostsByTag";
import getSortedPosts from "./getSortedPosts";
import postFilter from "./postFilter";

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

/** Translations share the same file path inside each language folder. */
const getTranslationKey = (filePath: string | undefined) =>
  filePath?.replace(BLOG_PT_PATH, "").replace(BLOG_EN_PATH, "");

/** Path of the page in `lang` (without language prefix), or null if missing. */
async function findPage(current: Lang, lang: Lang, segments: string[]) {
  const [section, slug, page] = segments;
  const path = `/${segments.join("/")}`;
  if (section === "404") return null;
  if (!slug || (section !== "posts" && section !== "tags")) return path;

  const posts = await getCollection(getCollectionName(lang));

  if (section === "tags") {
    const total = getPostsByTag(posts, slug).length;
    return total > 0 && hasPage(total, page) ? path : null;
  }

  if (segments.length === 2 && isPageNumber(slug)) {
    return hasPage(getSortedPosts(posts).length, slug) ? path : null;
  }

  const currentPosts = await getCollection(getCollectionName(current));
  const post = currentPosts.find(
    ({ id, filePath }) => getPath(id, filePath) === path
  );
  const key = getTranslationKey(post?.filePath);
  const translation = posts.find(
    post => postFilter(post) && key && getTranslationKey(post.filePath) === key
  );
  return translation ? getPath(translation.id, translation.filePath) : null;
}

/** Resolves the current page in every language. */
export async function getLocalizedPages(url: URL): Promise<LocalizedPage[]> {
  const current = getLangFromUrl(url);
  const segments = url.pathname.split("/").filter(Boolean);
  if (segments[0] === current) segments.shift();

  const isListed = segments[0] === "posts" || segments[0] === "tags";
  const fallback = isListed ? `/${segments[0]}` : "/";

  return Promise.all(
    (Object.keys(languages) as Lang[]).map(async lang => {
      const path = await findPage(current, lang, segments);
      const href = getLocalizedPath(lang, path ?? fallback);
      return {
        lang,
        exists: path !== null,
        href: href.endsWith("/") ? href : `${href}/`,
      };
    })
  );
}
