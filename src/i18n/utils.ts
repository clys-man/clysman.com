import { ui, defaultLang } from "./ui";

export function getLangFromUrl(url: URL) {
  const [, lang] = url.pathname.split("/");
  if (lang in ui) return lang as keyof typeof ui;
  return defaultLang;
}

export function getCollectionName(
  lang: keyof typeof ui
): "blog_pt" | "blog_en" {
  if (lang === "pt_BR") return "blog_pt";
  return `blog_${lang}`;
}

export function useTranslations(lang: keyof typeof ui) {
  return function t(key: keyof (typeof ui)[typeof defaultLang]) {
    return ui[lang][key] || ui[defaultLang][key];
  };
}

/** The host redirects pages without the final slash. Files keep their path. */
export function withTrailingSlash(path: string): string {
  return path.endsWith("/") || /\.[a-z]+$/.test(path) ? path : `${path}/`;
}

/**
 * Returns the localized path for a given lang, ending in a slash.
 * Default lang (pt_BR) has no prefix: /posts/
 * Other langs get prefixed: /en/posts/
 */
export function getLocalizedPath(lang: keyof typeof ui, path: string): string {
  const localizedPath = withTrailingSlash(path);
  return lang === defaultLang ? localizedPath : `/${lang}${localizedPath}`;
}
