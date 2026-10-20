/** One route URL format for static HTML, route metadata and the sitemap. */
export function canonicalUrl(pathname: string, publicBase: string): string {
  const base = publicBase.replace(/\/+$/, "") + "/";
  const route = pathname.replace(/^\/+|\/+$/g, "");
  return route ? `${base}${route}/` : base;
}
