import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LayoutGrid, LayoutList, RotateCcw, Search, X } from "lucide-react";
import { MERCH, type MerchCover } from "@/lib/merch";
import type { Still } from "@/lib/gallery";
import { pageTitle } from "@/lib/film";
import { TOP_MAKERS, parseMerchFilters } from "@/lib/merch-filters";
import { Lightbox } from "@/components/lightbox";
import { useFilterFeedback } from "@/components/filter-feedback";
import { SourceLink } from "@/components/source-link";
import { ChapterNav } from "@/components/chapter-nav";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n";
import { MERCH_INTRO_EN, MERCH_GROUPS_EN } from "@/lib/i18n/merch-en";

export const Route = createFileRoute("/merch")({
  validateSearch: parseMerchFilters,
  head: () => ({
    meta: [{ title: pageTitle("官方周边与收藏品") }],
  }),
  component: Merch,
});

function coversToStills(covers: MerchCover[], isEn: boolean): Still[] {
  return covers.map((cover) => ({
    src: cover.image,
    title: cover.title,
    caption: isEn
      ? `Cover by ${cover.coverArtist} · Released ${cover.releaseDate}`
      : `${cover.coverArtist} 绘制 · ${cover.releaseDate} 发售`,
    source: isEn ? "DC Comics · Theatrical Variant Cover" : "DC Comics · 电影变体封面",
  }));
}

function MerchCoverGrid({ covers, isEn }: { covers: MerchCover[]; isEn: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const stills = coversToStills(covers, isEn);

  return (
    <>
      <ul className="grid grid-cols-3 gap-2 sm:gap-4">
        {covers.map((cover, i) => (
          <li key={cover.id} id={cover.id} className="scroll-mt-24">
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="archive-card relative group block w-full text-left"
              aria-label={
                isEn
                  ? `View full image: ${cover.title}, ${cover.coverArtist}`
                  : `查看大图：${cover.title}，${cover.coverArtist}`
              }
            >
              <div className="archive-image aspect-[2/3] overflow-hidden bg-elevated">
                <img
                  src={cover.image}
                  alt={cover.imageAlt}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-contain transition-opacity duration-150 group-hover:opacity-90"
                />
              </div>
              <p className="mt-2 font-sans text-xs font-black tracking-tight sm:text-sm">
                {cover.title}
              </p>
              <p className="mt-0.5 font-display text-2xs font-semibold tracking-[0.12em] text-faint uppercase sm:text-xs">
                {cover.coverArtist}
              </p>
              <p className="font-display text-2xs tracking-[0.12em] text-faint uppercase sm:text-xs">
                {cover.releaseDate}
              </p>
            </button>
          </li>
        ))}
      </ul>
      {open !== null ? (
        <Lightbox items={stills} index={open} onClose={() => setOpen(null)} onIndex={setOpen} locale={isEn ? "en" : "zh"} />
      ) : null}
    </>
  );
}

function Merch() {
  const { locale } = useI18n();
  const isEn = locale === "en";

  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const query = search.q ?? "";
  const selectedMaker = search.maker ?? null;
  const viewMode = search.view ?? "showcase";
  const { statusRef, resultsRef } = useFilterFeedback(JSON.stringify([search.q, search.maker, viewMode]));

  const setQuery = (q: string) => void navigate({
    search: (prev) => ({ ...prev, q: q || undefined }),
    replace: true,
    resetScroll: false,
  });
  const setSelectedMaker = (maker: string | null) => void navigate({
    search: (prev) => ({ ...prev, maker: maker ?? undefined }),
    resetScroll: false,
  });
  const setViewMode = (view: "showcase" | "grid") => void navigate({
    search: (prev) => ({ ...prev, view: view === "grid" ? "grid" : undefined }),
    resetScroll: false,
  });
  const [gridLightbox, setGridLightbox] = useState<Still | null>(null);
  const controlsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const updateHeight = () => {
      controls.parentElement?.style.setProperty("--merch-controls-height", `${controls.offsetHeight}px`);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(controls);
    return () => observer.disconnect();
  }, []);


  const totalItems = useMemo(
    () => MERCH.reduce((sum, g) => sum + g.items.length, 0),
    [],
  );

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MERCH.map((group) => {
      const filteredItems = group.items.filter((item) => {
        const matchMaker =
          !selectedMaker || item.maker.toLowerCase().includes(selectedMaker.toLowerCase());
        if (!matchMaker) return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.nameEn.toLowerCase().includes(q) ||
          item.maker.toLowerCase().includes(q) ||
          item.spec.toLowerCase().includes(q) ||
          item.body.toLowerCase().includes(q)
        );
      });
      return {
        ...group,
        items: filteredItems,
      };
    }).filter((group) => group.items.length > 0);
  }, [query, selectedMaker]);

  const totalMatches = useMemo(
    () => filteredGroups.reduce((sum, g) => sum + g.items.length, 0),
    [filteredGroups],
  );

  const isFiltered = Boolean(query.trim() || selectedMaker);

  async function handleReset() {
    await navigate({ search: (prev) => ({ ...prev, q: undefined, maker: undefined }), resetScroll: false });
    document.getElementById("collectibles-search")?.focus();
  }

  return (
    <main className="archive-refined merch-page archive-filter-feedback">
      <header className="relative isolate overflow-hidden border-b border-fg/10">
        <img
          src="/media/merch/hottoys.jpg"
          alt=""
          className="absolute inset-0 size-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/80 to-bg/50" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-display text-sm font-semibold tracking-[0.36em] text-blood uppercase">
              Merch / Licensed Collectibles
            </p>
            <span className="archive-meta">OFFICIAL VAULT · {totalItems} ITEMS</span>
          </div>
          <h1 className="mt-3 font-sans text-5xl font-black tracking-tight sm:text-6xl">
            {isEn ? "Licensed Merchandise & Collectibles" : "官方周边与收藏品"}
          </h1>
          <p className="mt-4 max-w-[42em] text-pretty leading-relaxed text-muted">
            {isEn ? MERCH_INTRO_EN : (
              "收录《新蝙蝠侠》上映期间及之后推出的官方授权衍生品，涵盖收藏级人偶与道具、高端雕像、经典载具、乐高套组、出版漫画、院线特典、艺术印刷、时装首饰、生活方式联名、大众玩具与服装，以及 Knight Models 电影线桌游战棋。系统整理马特·里夫斯电影宇宙的官方实体物料，第二部电影周边将在官方公布后持续补充。"
            )}
          </p>
        </div>
      </header>

      {/* Control Console: Search, Maker Filter, & View Mode. Scrolls away; only the section row stays pinned. */}
      <div className="archive-controls">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Search Box */}
            <div className="relative min-w-0 w-full flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
              <label htmlFor="collectibles-search" className="sr-only">{isEn ? "Search collectibles" : "检索藏品"}</label>
              <input
                id="collectibles-search"
                type="text"
                aria-label={isEn ? "Search collectibles" : "检索藏品"}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isEn ? "Search collectibles by name / maker / specs..." : "检索藏品名称 / 厂牌 / 规格..."}
                className="h-11 w-full border border-fg/15 bg-surface/70 pl-9 pr-11 text-sm text-fg placeholder:text-faint focus:border-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-fg"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    document.getElementById("collectibles-search")?.focus();
                  }}
                  className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center text-faint hover:text-fg"
                  aria-label={isEn ? "Clear search" : "清除搜索词"}
                >
                  <X className="size-3.5" />
                </button>
              ) : null}
            </div>

            {/* View Mode Switcher & Stats */}
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
              <span ref={statusRef} role="status" aria-live="polite" aria-atomic="true" className="font-mono text-xs text-faint">
                {isFiltered ? (
                  isEn ? (
                    <>
                      Matching <span className="text-blood font-semibold">{totalMatches}</span> / {totalItems} items
                    </>
                  ) : (
                    <>
                      匹配 <span className="text-blood font-semibold">{totalMatches}</span> / {totalItems} 件
                    </>
                  )
                ) : (
                  isEn ? (
                    <>{totalItems} items cataloged</>
                  ) : (
                    <>共收录 {totalItems} 件藏品</>
                  )
                )}
              </span>

              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => setViewMode("showcase")}
                  aria-pressed={viewMode === "showcase"}
                  title={isEn ? "Showcase Mode (Detailed View)" : "展柜模式（详尽大图）"}
                  className={cn(
                    "archive-choice flex items-center gap-1.5 font-display text-xs tracking-wider uppercase",
                    viewMode === "showcase"
                      ? "bg-blood text-fg font-bold"
                      : "text-muted hover:text-fg",
                  )}
                >
                  <LayoutList className="size-3.5" />
                  <span className="inline">{isEn ? "Showcase" : "展柜"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-pressed={viewMode === "grid"}
                  title={isEn ? "Grid Mode (Compact View)" : "网格模式（紧凑对比）"}
                  className={cn(
                    "archive-choice flex items-center gap-1.5 font-display text-xs tracking-wider uppercase",
                    viewMode === "grid"
                      ? "bg-blood text-fg font-bold"
                      : "text-muted hover:text-fg",
                  )}
                >
                  <LayoutGrid className="size-3.5" />
                  <span className="inline">{isEn ? "Grid" : "网格"}</span>
                </button>
              </div>

              {isFiltered ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex min-h-11 items-center gap-1 px-2 py-1 font-display text-xs tracking-wider text-muted hover:text-blood uppercase transition-colors"
                  title={isEn ? "Reset all filters" : "重置所有筛选"}
                >
                  <RotateCcw className="size-3.5" />
                  <span>{isEn ? "Reset" : "重置"}</span>
                </button>
              ) : null}
            </div>
          </div>

          {/* Maker Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            <span className="shrink-0 font-display tracking-widest text-xs text-faint uppercase mr-1">
              {isEn ? "MAKER:" : "厂牌:"}
            </span>
            <button
              type="button"
              onClick={() => setSelectedMaker(null)}
              aria-pressed={!selectedMaker}
              className={cn(
                "archive-choice shrink-0 font-display text-xs tracking-wider uppercase",
                !selectedMaker
                  ? "bg-fg text-bg font-bold"
                  : "text-muted hover:text-fg",
              )}
            >
              {isEn ? "ALL" : "全部"}
            </button>
            {TOP_MAKERS.map((m) => {
              const isSel = selectedMaker === m.match;
              return (
                <button
                  key={m.match}
                  type="button"
                  onClick={() => setSelectedMaker(isSel ? null : m.match)}
                  aria-pressed={isSel}
                  className={cn(
                    "archive-choice shrink-0 font-display text-xs tracking-wider uppercase",
                    isSel
                      ? "bg-blood text-fg font-bold"
                      : "text-muted hover:text-fg",
                  )}
                >
                  {isEn ? m.labelEn : m.labelZh}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Dynamic ChapterNav based on filtered results */}
      <div ref={controlsRef} className="sticky top-14 z-30 border-b border-fg/10 bg-bg/95 backdrop-blur-md sm:top-16">
      {filteredGroups.length > 0 ? (
        <ChapterNav
          label={isEn ? "Collectibles Sections" : "周边品类章节"}
          className="static border-b-0"
          items={filteredGroups.map((g) => {
            const enG = MERCH_GROUPS_EN[g.id];
            return {
              href: `#${g.id}`,
              label: isEn
                ? `${enG?.kicker ?? g.kicker} · ${enG?.title ?? g.titleEn}`
                : `${g.kicker} · ${g.title}`,
              count: g.items.length,
            };
          })}
        />
      ) : null}
      </div>

      {/* Main Content List */}
      <div ref={resultsRef} className="archive-filter-results">
      {filteredGroups.length > 0 ? (
        filteredGroups.map((group) => {
          const enGroup = MERCH_GROUPS_EN[group.id];
          const kicker = isEn && enGroup ? enGroup.kicker : group.kicker;
          const title = isEn ? group.titleEn : group.title;
          const intro = isEn && enGroup ? enGroup.intro : group.intro;

          return (
            <section key={group.id} id={group.id} className="scroll-mt-36 border-t border-fg/10">
              <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
                <div className="flex flex-wrap items-baseline justify-between gap-2" data-reveal="">
                  <div>
                    <p className="font-display text-sm font-semibold tracking-[0.36em] text-blood uppercase">
                      {kicker} / {group.titleEn}
                    </p>
                    <h2 className="mt-2 font-sans text-3xl font-black tracking-tight sm:text-4xl">
                      {title}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-faint">
                    {isEn ? `${group.items.length} items` : `${group.items.length} 件藏品`}
                  </span>
                </div>
                <p className="mt-3 max-w-[42em] text-pretty leading-relaxed text-muted">{intro}</p>

                {/* Showcase Mode */}
                {viewMode === "showcase" ? (
                  <ul className="mt-10 grid gap-10 sm:grid-cols-2">
                    {group.items.map((item, i) => {
                      const hasCovers = Boolean(item.covers?.length);
                      const featured = !hasCovers && i === 0 && group.items.length > 1;
                      const itemName = isEn ? item.nameEn : item.name;
                      const itemSub = isEn ? item.name : item.nameEn;

                      return (
                        <li
                          key={item.id}
                          id={item.id}
                          className={cn("archive-record pt-6", (featured || hasCovers) && "sm:col-span-2")}
                        >
                          <article>
                            {hasCovers && item.covers ? (
                              <MerchCoverGrid covers={item.covers} isEn={isEn} />
                            ) : (
                              <figure className="archive-image merch-mount">
                                <img
                                  src={item.image}
                                  alt={item.imageAlt}
                                  loading="lazy"
                                  decoding="async"
                                  className={
                                    featured
                                      ? "mx-auto aspect-[4/3] max-h-[56vh] w-full object-contain"
                                      : "mx-auto aspect-[4/3] w-full object-contain"
                                  }
                                />
                              </figure>
                            )}
                            <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                              <h3 className="font-sans text-2xl font-black tracking-tight">{itemName}</h3>
                              <p className="font-display text-sm font-semibold tracking-wide text-muted">
                                {itemSub}
                              </p>
                            </div>
                            <p className="mt-1 font-display text-xs font-semibold tracking-[0.18em] text-faint uppercase">
                              {item.maker} · {item.year} · {item.spec}
                            </p>
                            <p className="mt-3 max-w-[42em] text-pretty text-sm leading-relaxed text-muted sm:text-base">
                              {item.body}
                            </p>
                            {item.sourceUrl && item.sourceLabel ? (
                              <SourceLink
                                label={item.sourceLabel}
                                href={item.sourceUrl}
                                tier={item.sourceTier}
                                verifiedAt={item.verifiedAt}
                              />
                            ) : null}
                          </article>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  /* Compact Grid Mode */
                  <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {group.items.map((item) => {
                      const itemName = isEn ? item.nameEn : item.name;
                      const itemSub = isEn ? item.name : item.nameEn;

                      return (
                        <li key={item.id} id={item.id} data-reveal="" className="min-w-0">
                          <button
                            type="button"
                            onClick={() =>
                              setGridLightbox({
                                src: item.image,
                                title: itemName,
                                caption: `${item.maker} · ${item.year} · ${item.spec}`,
                                source: item.sourceLabel ?? (isEn ? "Official Material Archive" : "官方物料档案"),
                              })
                            }
                            className="archive-card relative archive-image-entry group flex h-full w-full flex-col text-left"
                            aria-label={isEn ? `View full image for ${itemName}` : `查看 ${itemName} 大图`}
                          >
                            <span className="archive-image merch-mount relative block aspect-square w-full overflow-hidden">
                              <img
                                src={item.image}
                                alt={item.imageAlt}
                                loading="lazy"
                                decoding="async"
                                className="size-full object-contain transition-opacity duration-200 group-hover:opacity-90"
                              />
                            </span>
                            <span className="mt-3 flex flex-1 flex-col justify-between">
                              <span>
                                <span className="flex items-center justify-between gap-1 font-display text-xs tracking-wider text-faint uppercase">
                                  <span className="truncate font-semibold text-blood">{item.maker}</span>
                                  <span>{item.year}</span>
                                </span>
                                <span
                                  role="heading"
                                  aria-level={4}
                                  className="mt-1.5 block font-sans text-base font-bold leading-snug tracking-tight text-fg"
                                >
                                  {itemName}
                                </span>
                                <span className="mt-0.5 block line-clamp-1 font-display text-xs text-faint">
                                  {itemSub}
                                </span>
                              </span>
                              <span className="mt-2 block line-clamp-2 text-xs leading-relaxed text-muted">
                                {item.body}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          );
        })
      ) : (
        /* Empty State */
        <div className="mx-auto max-w-2xl px-4 py-24 text-center">
          <div className="inline-flex size-14 items-center justify-center border border-fg/20 bg-surface text-faint mb-4">
            <Search className="size-6 text-blood" />
          </div>
          <h2 className="font-sans text-2xl font-black tracking-tight text-fg">
            {isEn ? "No matching collectibles found" : "未检索到匹配的周边藏品"}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {isEn ? (
              <>
                No official material matched “<span className="text-fg">{query || selectedMaker}</span>”. Try different keywords or clear maker filters.
              </>
            ) : (
              <>
                没有找到与 “<span className="text-fg">{query || selectedMaker}</span>” 相关的官方物料，请尝试更换关键词或清除厂牌标签。
              </>
            )}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-6 inline-flex min-h-11 items-center gap-2 border border-blood bg-blood/10 px-4 py-2 font-display text-xs font-semibold tracking-[0.2em] text-blood uppercase hover:bg-blood hover:text-fg transition-colors"
          >
            <RotateCcw className="size-3.5" />
            <span>{isEn ? "Reset All Filters" : "重置所有筛选"}</span>
          </button>
        </div>
      )}

      </div>

      {/* Grid mode Lightbox */}
      {gridLightbox ? (
        <Lightbox
          locale={locale}
          items={[gridLightbox]}
          index={0}
          onClose={() => setGridLightbox(null)}
          onIndex={() => {}}
        />
      ) : null}

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <p className="text-sm text-faint">
          {isEn ? (
            <>
              The BatcaveCN The Batman Part II special archive is a non-commercial fan database and does not offer items for sale. Product imagery and specifications are curated from public materials published by Medicom Toy, BANDAI SPIRITS, Mezco, Beast Kingdom, INART, Hot Toys, McFarlane, Iron Studios, Infinity Studio, Prime 1 Studio, Factory Entertainment, Jazzinc, Spin Master, LEGO, DC Comics, LANVIN, Carhartt, PUMA, Fossil, Police, Kross Studio, House of Sillage, Dr. Squatch, Rubies, Mondo, Abrams, and Warner Bros. Home Entertainment. For film gear specifications, see{" "}
              <Link to="/gear" className="text-fg underline-offset-4 hover:underline">
                Explore the Batcave
              </Link>
              ; to understand prequel novel and comic canon placements, see{" "}
              <Link to="/recap" className="text-fg underline-offset-4 hover:underline">
                Recap & Universe
              </Link>
              .
            </>
          ) : (
            <>
              Batman小站《新蝙蝠侠2》专题档案为非商业资料库，不提供任何商品购买与销售服务。产品展示图与技术规格均整理自
              Medicom Toy、BANDAI SPIRITS、Mezco、Beast Kingdom、INART、良品制造、Hot Toys、McFarlane、
              Iron Studios、Infinity Studio、Prime 1 Studio、Factory Entertainment、Jazzinc、Spin Master、乐高、
              DC Comics、LANVIN、Carhartt、PUMA、Fossil、Police、Kross Studio、House of Sillage、Dr. Squatch、Rubies、Mondo、Abrams
              及华纳家庭娱乐等授权厂牌公开物料。查阅电影装备设定请前往{" "}
              <Link to="/gear" className="text-fg underline-offset-4 hover:underline">
                探索蝙蝠洞
              </Link>
              ，了解衍生小说与漫画在故事线中的承接关系请查阅{" "}
              <Link to="/recap" className="text-fg underline-offset-4 hover:underline">
                前作回顾
              </Link>
              。
            </>
          )}
        </p>
      </div>
    </main>
  );
}
