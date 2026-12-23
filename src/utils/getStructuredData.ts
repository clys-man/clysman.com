import profile from "@/assets/images/profile.jpg";
import { SITE } from "@/config";
import { SOCIALS } from "@/constants";

interface Options {
  title: string;
  description: string;
  author: string;
  url: string;
  image: string;
  language: string;
  /** Path without the language prefix, e.g. "/about" */
  path: string;
  pubDatetime?: Date;
  modDatetime?: Date | null;
}

/** JSON-LD for the page: an article for posts, a profile for home and about. */
export function getStructuredData(options: Options) {
  const { title, description, author, url, image, language, path } = options;
  const { pubDatetime, modDatetime } = options;

  if (pubDatetime) {
    return {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: title.replace(` | ${SITE.title}`, ""),
      description,
      image,
      url,
      inLanguage: language,
      datePublished: pubDatetime.toISOString(),
      ...(modDatetime && { dateModified: modDatetime.toISOString() }),
      author: [{ "@type": "Person", name: author, url: SITE.profile }],
    };
  }

  if (path === "/" || path === "/about") {
    return {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      url,
      inLanguage: language,
      mainEntity: {
        "@type": "Person",
        name: SITE.author,
        description,
        url: SITE.profile,
        image: new URL(profile.src, SITE.website).href,
        sameAs: SOCIALS.map(({ href }) => href).filter(href =>
          href.startsWith("http")
        ),
      },
    };
  }

  return null;
}
