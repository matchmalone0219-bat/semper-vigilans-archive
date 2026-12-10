import { Fragment, lazy, Suspense, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Bookmark, ChevronDown, Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { FILM } from "@/data/film";
import { rootsNavSection } from "@/lib/roots";
import { SiteSearchButton } from "@/components/site-search";
import { ScrollToTop } from "@/components/scroll-to-top";
import { LanguageToggle } from "@/components/language-toggle";
import { ArchiveModal } from "@/components/archive-modal";
import { useI18n, type TranslationDictionary } from "@/lib/i18n";

const BATCAVECN_URL = "https://www.batcavecn.com/";

interface NavChild {
  to: string;
  hash?: string;
  label: string;
  dividerBefore?: boolean;
}

interface NavItem {
  to: string;
  label: string;
  paths?: string[];
  children?: NavChild[];
}

function getNav(t: TranslationDictionary): NavItem[] {
  return [
    {
      to: "/dossier",
      label: t.nav.dossier,
      paths: ["/dossier", "/people", "/places", "/map", "/cases"],
      children: [
        { to: "/dossier", hash: "facts", label: t.nav.facts },
        { to: "/dossier", hash: "plot", label: t.nav.plot },
        { to: "/dossier", hash: "cast", label: t.nav.cast },
        { to: "/people/relations", label: t.nav.relationsNav },
        { to: "/dossier", hash: "features", label: t.nav.features },
        { to: "/dossier", hash: "drama", label: t.nav.productionOdyssey },
        { to: "/dossier", hash: "log", label: t.nav.log },
      ],
    },
    {
      to: "/recap",
      label: t.nav.universe,
      paths: ["/recap"],
      children: [
        { to: "/recap", hash: "gotham-timeline", label: t.nav.timeline },
        { to: "/recap", hash: "the-batman", label: t.nav.theBatman },
        { to: "/recap", hash: "the-penguin", label: t.nav.thePenguin },
        { to: "/roots", hash: "comics", label: t.nav.dcComics },
        { to: "/roots", hash: "riddles", label: t.nav.riddleStudies },
        { to: "/roots", hash: "lore", label: t.nav.cityLore },
      ],
    },
    {
      to: "/craft",
      label: t.nav.production,
      paths: ["/craft", "/gallery", "/interviews"],
      children: [
        { to: "/roots", hash: "cinema", label: t.nav.noirCinema },
        { to: "/craft", hash: "score", label: t.nav.score },
        { to: "/craft", hash: "soundtrack-list", label: t.nav.soundtrack },
        { to: "/craft", hash: "lens", label: t.nav.cinematography },
        { to: "/craft", hash: "map", label: t.nav.locations },
        { to: "/gallery", label: t.nav.gallery, dividerBefore: true },
        { to: "/interviews", label: t.nav.interviews },
      ],
    },
    {
      to: "/merch",
      label: t.nav.collectibles,
      paths: ["/merch"],
      children: [
        { to: "/merch", hash: "figures", label: t.nav.figures },
        { to: "/merch", hash: "props", label: t.nav.props },
        { to: "/merch", hash: "statues", label: t.nav.statues },
        { to: "/merch", hash: "vehicles", label: t.nav.vehicles },
        { to: "/merch", hash: "lego", label: t.nav.lego },
        { to: "/merch", hash: "print", label: t.nav.comics },
        { to: "/merch", hash: "media", label: t.nav.media },
        { to: "/merch", hash: "posters", label: t.nav.posters },
        { to: "/merch", hash: "prints", label: t.nav.artPrints },
        { to: "/merch", hash: "fashion", label: t.nav.fashion },
        { to: "/merch", hash: "lifestyle", label: t.nav.lifestyle },
        { to: "/merch", hash: "toys", label: t.nav.toys },
        { to: "/merch", hash: "miniatures", label: t.nav.miniatures },
      ],
    },
  ];
}

function navActive(item: NavItem, pathname: string, hash: string) {
  if (pathname === "/roots" || pathname.startsWith("/roots/")) {
    const section = rootsNavSection(hash);
    if (item.to === "/recap") return section === "world";
    if (item.to === "/craft") return section === "craft";
    return false;
  }
  const paths = item.paths ? item.paths : [item.to];
  return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

// The reading archive labels every record on the site, so its data stays out of the
// first-load bundle; a same-looking placeholder holds its place until the chunk lands.
const ReadingArchiveButton = lazy(() =>
  import("@/components/reading-archive").then((module) => ({ default: module.ReadingArchiveButton })),
);

function ReadingArchivePlaceholder({ label }: { label: string }) {
  return (
    <button type="button" className="reading-archive-trigger" aria-label={label} title={label} aria-haspopup="dialog" aria-expanded={false} disabled>
      <Bookmark size={18} aria-hidden="true" />
    </button>
  );
}

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash });
  const navigate = useNavigate();
  const { locale, t } = useI18n();
  const navItems = useMemo(() => getNav(t), [t]);
  const [open, setOpen] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);
  const previousPathname = useRef(pathname);
  const activeHash = hydrated ? hash : "";
  const isHome = pathname === "/";
  const isRata = pathname.startsWith("/rataalada");
  const isSearch = pathname === "/search";

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    const el = mainRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anim = el.animate(
      [
        { opacity: 0.72, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => anim.cancel();
  }, [pathname]);

  useEffect(() => {
    let rafId: number | null = null;

    function updateProgress() {
      rafId = null;
      const el = document.documentElement;
      const total = el.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 24);
      if (total > 0) {
        setScrollProgress(Math.min(1, Math.max(0, window.scrollY / total)));
      } else {
        setScrollProgress(0);
      }
    }

    function onScroll() {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateProgress);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    updateProgress();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.repeat || isRata || document.querySelector('[role="dialog"][aria-modal="true"], dialog[open]')) return;
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable;
      const goSearch = () => {
        if (isSearch) {
          document.querySelector<HTMLInputElement>("[data-site-search-input]")?.focus();
          return;
        }
        navigate({ to: "/search" });
      };
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        goSearch();
      } else if (event.key === "/" && !typing) {
        event.preventDefault();
        goSearch();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSearch, isRata, navigate]);

  useEffect(() => {
    setOpen(false);
  }, [pathname, hash]);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    closeOnDesktop();
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [open]);

  if (isRata) {
    return <div className="relative min-h-svh">{children}</div>;
  }

  return (
    <div className="relative min-h-svh">
      <a
        href="#site-main-content"
        className="fixed left-4 top-2 z-[130] -translate-y-20 bg-fg px-4 py-3 text-sm font-semibold text-bg focus:translate-y-0 focus:outline-2 focus:outline-offset-2 focus:outline-fg"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("site-main-content")?.focus({ preventScroll: true });
          window.scrollTo({ top: 0, behavior: "instant" });
        }}
      >
        {locale === "zh" ? "跳至正文" : "Skip to content"}
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-200",
          isHome && !scrolled
            ? "border-transparent bg-gradient-to-b from-bg/80 to-transparent"
            : "border-fg/10 bg-bg/85 backdrop-blur-md",
        )}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:h-16 sm:px-6">
          <Link
            to="/"
            className="min-w-0 truncate max-sm:max-w-[5.5rem] max-sm:whitespace-normal max-sm:leading-tight font-display text-sm font-extrabold tracking-[0.16em] text-blood uppercase sm:text-lg"
          >
            {FILM.siteName}
          </Link>
          <nav className="relative z-10 hidden min-w-0 items-center gap-3 lg:gap-5 md:ml-auto md:flex">
            {navItems.map((item) => (
              <div key={item.to} className="group relative flex h-16 items-center">
                <Link
                  to={item.to}
                  className={cn(
                    "flex items-center gap-1 border-b-2 py-2 text-xs font-medium tracking-[0.18em] uppercase transition-colors duration-150",
                    navActive(item, pathname, activeHash) ? "border-blood font-bold text-fg" : "border-transparent text-muted hover:border-blood hover:text-fg",
                  )}
                >
                  {item.label}
                  {item.children && item.children.length > 0 ? (
                    <ChevronDown className="size-3 transition-transform group-hover:rotate-180" />
                  ) : null}
                </Link>
                {item.children && item.children.length > 0 ? (
                  <div className="pointer-events-none absolute left-1/2 top-[calc(100%-1px)] max-h-[calc(100vh-4.5rem)] min-w-48 -translate-x-1/2 -translate-y-1.5 overflow-y-auto overscroll-contain border border-fg/15 border-t-2 border-t-blood bg-surface/95 p-1.5 opacity-0 shadow-[0_12px_36px_rgba(0,0,0,0.85),0_0_16px_color-mix(in_oklab,var(--color-blood)_12%,transparent)] backdrop-blur-md transition-[opacity,transform] duration-150 ease-out group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none">
                    {item.children.map((child) => {
                      const isSelected =
                        hydrated &&
                        pathname.replace(/\/$/, "") === child.to &&
                        activeHash.replace(/^#/, "") === (child.hash ?? "");
                      return (
                        <div key={`${child.to}-${child.hash ?? child.label}`}>
                          {child.dividerBefore ? (
                            <div className="my-1 border-t border-fg/10" aria-hidden="true" />
                          ) : null}
                          <Link
                            to={child.to}
                            hash={child.hash}
                            data-selected={isSelected}
                            activeOptions={{ exact: true, includeHash: hydrated }}
                            className={cn(
                              "archive-nav-link block whitespace-nowrap px-3 py-2 text-xs font-medium tracking-[0.14em] transition-colors hover:bg-elevated hover:text-fg focus-visible:outline-2 focus-visible:outline-fg",
                              isSelected ? "bg-elevated/70 font-semibold text-fg" : "text-muted",
                            )}
                          >
                            {child.label}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ))}
          </nav>
          <div className="relative z-[91] flex shrink-0 items-center gap-1.5 md:ml-4">
            <a
              href={BATCAVECN_URL}
              className="hidden items-center px-2 py-2 font-display text-[10px] font-semibold tracking-[0.18em] text-faint uppercase transition-colors hover:text-fg xl:inline-flex"
            >
              BATCAVECN ↗
            </a>
            <SiteSearchButton compact />
            <Suspense fallback={<ReadingArchivePlaceholder label={locale === "zh" ? "我的档案" : "My archive"} />}>
              <ReadingArchiveButton />
            </Suspense>
            <LanguageToggle className="min-h-11 min-w-11 max-sm:justify-center max-sm:px-2 max-sm:gap-0 max-sm:[&>svg]:hidden max-sm:[&>span]:hidden max-sm:[&>span.font-bold]:inline" />
            <button
              type="button"
              className="relative grid size-11 place-items-center text-fg md:hidden"
              aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={open}
              aria-controls={open ? "site-mobile-menu" : undefined}
              onClick={() => {
                setExpandedMenu(navItems.find((item) => navActive(item, pathname, activeHash))?.to ?? null);
                setOpen((v) => !v);
              }}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {/* Crimson Scroll Reading Progress Indicator */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-blood transition-transform duration-75 ease-out"
          style={{ transform: `scaleX(${scrollProgress})` }}
          aria-hidden="true"
        />
      </header>

      {open ? (
        <ArchiveModal label={locale === "zh" ? "站点导航" : "Site navigation"} onClose={() => setOpen(false)}>
          <div id="site-mobile-menu" className="fixed inset-0 z-[100] flex flex-col bg-surface md:hidden">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-fg/10 px-4 sm:h-16 sm:px-6">
              <span className="font-display text-sm font-extrabold tracking-[0.16em] text-fg">{FILM.siteName}</span>
              <button type="button" data-modal-close onClick={() => setOpen(false)} aria-label={t.nav.closeMenu}
                className="grid size-11 place-items-center text-fg focus-visible:outline-2 focus-visible:outline-fg">
                <X className="size-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-8 sm:px-6">
              <div className="border-b border-fg/10 py-4">
                <LanguageToggle variant="full" />
                <a href={BATCAVECN_URL} className="mt-2 flex min-h-11 items-center text-sm font-semibold text-fg">
                  {locale === "zh" ? "← 返回 Batman小站" : "← Back to BatcaveCN"}
                </a>
              </div>
              <nav aria-label={locale === "zh" ? "主要栏目" : "Main sections"} className="py-3">
                {navItems.map((item) => {
                  const expanded = expandedMenu === item.to;
                  const sectionId = `mobile-nav-${item.to.slice(1)}`;
                  return (
                    <div key={item.to} className="border-b border-fg/10 py-2 last:border-0">
                      <div className="flex items-center justify-between gap-3">
                        <Link to={item.to} onClick={() => setOpen(false)} className={cn("flex min-h-11 flex-1 items-center font-sans text-xl font-black tracking-tight", navActive(item, pathname, activeHash) ? "text-fg" : "text-muted")}>{item.label}</Link>
                        {item.children?.length ? (
                          <button type="button" aria-expanded={expanded} aria-controls={sectionId}
                            aria-label={locale === "zh" ? `${expanded ? "收起" : "展开"}${item.label}子目录` : `${expanded ? "Collapse" : "Expand"} ${item.label} sections`}
                            onClick={() => setExpandedMenu(expanded ? null : item.to)}
                            className="grid size-11 shrink-0 place-items-center text-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-fg">
                            <ChevronDown className={cn("size-5", expanded && "rotate-180")} />
                          </button>
                        ) : null}
                      </div>
                      {item.children?.length ? (
                        <div id={sectionId} hidden={!expanded} className="pb-2 pt-1">
                          {item.children.map((child) => {
                            const isSelected = hydrated && pathname.replace(/\/$/, "") === child.to && activeHash.replace(/^#/, "") === (child.hash ?? "");
                            return (
                              <Fragment key={`${child.to}-${child.hash ?? child.label}`}>
                                {child.dividerBefore ? <div className="my-2 border-t border-fg/10" aria-hidden="true" /> : null}
                                <Link to={child.to} hash={child.hash} onClick={() => setOpen(false)} data-selected={isSelected} activeOptions={{ exact: true, includeHash: hydrated }}
                                  className={cn("archive-nav-link flex min-h-11 items-center px-3 text-sm transition-colors hover:bg-fg/5 focus-visible:outline-2 focus-visible:outline-fg", isSelected ? "bg-fg/5 font-semibold text-fg" : "text-muted hover:text-fg")}>
                                  {child.label}
                                </Link>
                              </Fragment>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </nav>
            </div>
          </div>
        </ArchiveModal>
      ) : null}

      <div ref={mainRef} id="site-main-content" tabIndex={-1} className={cn("outline-none", !isHome && "pt-14 sm:pt-16")}>{children}</div>

      <footer className="border-t border-fg/10 px-4 py-10 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 text-sm text-muted sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-display text-xl font-extrabold tracking-[0.16em] text-blood uppercase">
              {FILM.siteName}
            </p>
            <p className="mt-1">
              {t.footer.siteDesc}
            </p>
            <a
              href={BATCAVECN_URL}
              className="mt-3 inline-flex font-display text-xs font-semibold tracking-[0.14em] text-blood-text uppercase transition-colors hover:text-fg"
            >
              {locale === "zh" ? "← 返回 Batman小站" : "← Back to BatcaveCN"}
            </a>
            <p className="mt-4 max-w-md text-pretty text-xs leading-relaxed text-faint">
              {t.footer.disclaimer}
            </p>
          </div>
          <div className="flex flex-col gap-6 sm:flex-row sm:gap-10">
            <div>
              <p className="font-display text-xs font-semibold tracking-[0.22em] text-faint uppercase">
                {t.footer.sections.dossier}
              </p>
              <ul className="mt-2 space-y-1">
                <li>
                  <Link to="/dossier" className="hover:text-fg">
                    {t.nav.dossier}
                  </Link>
                </li>
                <li>
                  <Link to="/people" className="hover:text-fg">
                    {t.nav.people}
                  </Link>
                </li>
                <li>
                  <Link to="/places" className="hover:text-fg">
                    {t.nav.places}
                  </Link>
                </li>
                <li>
                  <Link to="/recap" className="hover:text-fg">
                    {t.nav.timeline}
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="font-display text-xs font-semibold tracking-[0.22em] text-faint uppercase">
                {t.footer.sections.artAndRoots}
              </p>
              <ul className="mt-2 space-y-1">
                <li>
                  <Link to="/roots" className="hover:text-fg">
                    {t.nav.dcComics}
                  </Link>
                </li>
                <li>
                  <Link to="/craft" className="hover:text-fg">
                    {t.nav.production}
                  </Link>
                </li>
                <li>
                  <Link to="/craft" hash="map" className="hover:text-fg">
                    {t.nav.locations}
                  </Link>
                </li>
                <li>
                  <Link to="/craft" hash="soundtrack-list" className="hover:text-fg">
                    {t.nav.soundtrack}
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="font-display text-xs font-semibold tracking-[0.22em] text-faint uppercase">
                {t.footer.sections.interactive}
              </p>
              <ul className="mt-2 space-y-1">
                <li>
                  <Link to="/gear" className="hover:text-fg">
                    {t.nav.gear}
                  </Link>
                </li>
                <li>
                  <Link to="/merch" className="hover:text-fg">
                    {t.nav.collectibles}
                  </Link>
                </li>
                <li>
                  <Link to="/gallery" className="hover:text-fg">
                    {t.nav.gallery}
                  </Link>
                </li>
                <li>
                  <Link to="/rataalada" className="hover:text-fg">
                    {t.nav.cipher}
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
      {!isRata && <ScrollToTop />}
    </div>
  );
}
