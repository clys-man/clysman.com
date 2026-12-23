import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { getPath } from "@/utils/getPath";
import getSortedPosts from "@/utils/getSortedPosts";
import { SITE } from "@/config";
import { useTranslations } from "@/i18n/utils";

export async function GET() {
  const posts = await getCollection("blog_en");
  const sortedPosts = getSortedPosts(posts);
  return rss({
    title: `${SITE.title} (EN)`,
    description: useTranslations("en")("site.description"),
    site: SITE.website,
    items: sortedPosts.map(({ data, id, filePath }) => ({
      link: `/en${getPath(id, filePath)}`,
      title: data.title,
      description: data.description,
      pubDate: new Date(data.modDatetime ?? data.pubDatetime),
    })),
  });
}
