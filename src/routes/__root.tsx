import { useEffect, useRef } from "react";
import { createRootRoute, HeadContent, Outlet, Scripts, useRouter } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { HashTarget } from "@/components/hash-target";
import { Atmosphere } from "@/components/atmosphere";
import { HeaderSpotlight } from "@/components/header-spotlight";
import { ScrollReveal } from "@/components/scroll-reveal";
import "@/components/archive-hover.css";
import "@/components/archive-motion.css";
import { SiteChrome } from "@/components/site-chrome";
import { pageTitle, siteDescription } from "@/lib/film";
import { useI18n } from "@/lib/i18n";
import { canonicalUrl } from "@/lib/page-url";
import appCss from "../styles.css?url";

const BASE_URL = import.meta.env.BASE_URL;
const IS_STATIC_BUILD = import.meta.env.MODE === "github-pages" || import.meta.env.MODE === "edgeone";
const PUBLIC_URL = import.meta.env.MODE === "edgeone"
  ? (import.meta.env.VITE_PUBLIC_URL || "https://archive.batcavecn.com/").replace(/\/?$/, "/")
  : "https://matchmalone0219-bat.github.io/semper-vigilans-archive/";

export const Route = createRootRoute({
  head: ({ matches }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: pageTitle() },
      {
        name: "description",
        content: siteDescription(),
      },
      { name: "theme-color", content: "#050505" },
      { property: "og:title", content: pageTitle() },
      {
        property: "og:description",
        content: siteDescription(),
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl(matches.at(-1)?.pathname ?? "/", PUBLIC_URL) },
      { property: "og:image", content: `${PUBLIC_URL}media/hero-winter.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: `${BASE_URL}favicon.svg` },
      { rel: "canonical", href: canonicalUrl(matches.at(-1)?.pathname ?? "/", PUBLIC_URL) },
      { rel: "stylesheet", href: appCss },
      ...(!IS_STATIC_BUILD
        ? [
            { rel: "manifest", href: "/__grok/manifest.webmanifest" },
            { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
          ]
        : []),
    ],
  }),
  component: RootDocument,
});

/** Marks the document once React owns it, so UI tests never act on inert server HTML. */
function HydrationMarker() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
  }, []);
  return null;
}

function LocaleMetadata() {
  const { locale } = useI18n();
  const router = useRouter();
  const prevLocale = useRef(locale);
  useEffect(() => {
    if (prevLocale.current === locale) return;
    prevLocale.current = locale;
    void router.invalidate();
  }, [locale, router]);
  return null;
}

function AppShell() {
  return (
    <>
        <HydrationMarker />
        <LocaleMetadata />
        <PreviewHostBridge />
        <AuthProvider>
          <HashTarget />
          <Atmosphere />
          <HeaderSpotlight />
          <ScrollReveal />
          <SiteChrome>
            <Outlet />
          </SiteChrome>
        </AuthProvider>
    </>
  );
}

function RootDocument() {
  // Static builds mount into index.html's #root, which already owns <html>/<body>.
  // Rendering a second document shell there makes React loop forever on some
  // focus/click events (frozen tab on /search and when opening dialogs).
  if (IS_STATIC_BUILD) {
    return (
      <>
        <HeadContent />
        <AppShell />
      </>
    );
  }
  return (
    <html lang="zh-CN" className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="bg-bg font-sans text-fg">
        <AppShell />
        <Scripts />
      </body>
    </html>
  );
}
