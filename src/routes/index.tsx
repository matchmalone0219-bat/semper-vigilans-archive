import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { HomeEntries } from "@/components/home-entries";
import { Countdown } from "@/components/countdown";
import { Snow } from "@/components/atmosphere";
import { BiliPlayer } from "@/components/bili-player";
import { ArchiveModal } from "@/components/archive-modal";
import { pageTitle } from "@/lib/film";
import { FILM, LOG, type LogVideo } from "@/data/film";
import { MERCH } from "@/lib/merch";
import { SignalsHub } from "@/components/home/signals-hub";
import { Kicker } from "@/components/kicker";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ title: pageTitle() }],
  }),
  component: Home,
});

function Home() {
  const [activeVideo, setActiveVideo] = useState<LogVideo | null>(null);
  const { locale, t } = useI18n();
  const heroBgRef = useRef<HTMLImageElement>(null);
  const prologueRef = useRef<HTMLElement>(null);
  const prologueBgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      const vh = window.innerHeight || 1;
      const y = window.scrollY;
      if (heroBgRef.current && y <= vh * 1.4) {
        const offset = Math.min(48, Math.max(0, y * 0.22));
        heroBgRef.current.style.setProperty("--hero-parallax", `${offset.toFixed(1)}px`);
      }
      if (prologueRef.current && prologueBgRef.current) {
        const rect = prologueRef.current.getBoundingClientRect();
        if (rect.bottom >= 0 && rect.top <= vh) {
          const progress = (vh - rect.top) / (vh + rect.height) - 0.5;
          const offset = Math.max(-28, Math.min(28, progress * -52));
          prologueBgRef.current.style.setProperty("--prologue-parallax", `${offset.toFixed(1)}px`);
        }
      }
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateParallax);
    };
    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Holdings counted from the data, so the cards never drift from what the sections contain.
  const logCount = LOG.filter((entry) => !entry.upcoming).length;
  const merchCount = MERCH.reduce((sum, group) => sum + group.items.length, 0);
  const coreLinks = [
    {
      to: "/dossier",
      no: "01",
      kicker: "Dossier",
      count: locale === "zh" ? `${logCount} 篇日志` : `${logCount} log entries`,
      title: t.home.coreLinks.dossierTitle,
      description: t.home.coreLinks.dossierDesc,
      image: "/media/still-riddle-card.jpg",
    },
    {
      to: "/recap",
      no: "02",
      kicker: "Universe",
      count: null,
      title: t.home.coreLinks.universeTitle,
      description: t.home.coreLinks.universeDesc,
      image: "/media/still-riddler-lair.jpg",
    },
    {
      to: "/craft",
      no: "03",
      kicker: "Behind the Scenes",
      count: null,
      title: t.home.coreLinks.craftTitle,
      description: t.home.coreLinks.craftDesc,
      image: "/media/still-bts-monitor.jpg",
    },
    {
      to: "/merch",
      no: "04",
      kicker: "Collection",
      count: locale === "zh" ? `${merchCount} 件` : `${merchCount} items`,
      title: t.home.coreLinks.merchTitle,
      description: t.home.coreLinks.merchDesc,
      image: "/media/merch/p1s.jpg",
    },
  ] as const;

  return (
    <main>
      {/* Hero Section */}
      <section data-spotlight-stage className="relative isolate min-h-svh overflow-hidden">
        <img
          ref={heroBgRef}
          src="/media/hero-winter.jpg"
          alt={
            locale === "zh"
              ? "蝙蝠侠立于屋顶，俯瞰暮色与积云下的哥谭"
              : "Batman standing on a rooftop overlooking Gotham beneath twilight clouds"
          }
          className="home-hero-bg absolute inset-0 size-full object-cover object-[68%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-bg/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-bg/55 to-transparent" />
        <Snow />
        <div className="relative z-10 mx-auto flex min-h-svh max-w-6xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 sm:pb-20">
          <div className="stagger-in max-w-4xl">
            <p className="font-display text-sm font-semibold tracking-[0.42em] text-fg/70 uppercase">
              {t.home.heroKicker}
            </p>
            <h1 className="mt-3 font-display font-extrabold leading-[0.88] tracking-[0.04em] text-blood uppercase">
              <span className="block text-6xl sm:text-7xl md:text-8xl">Semper</span>
              <span className="block text-5xl sm:text-6xl md:text-7xl">Vigilans</span>
            </h1>
            <p className="mt-2 font-sans text-xl font-black tracking-tight text-fg sm:text-2xl">
              {t.home.archiveTitle}
            </p>
            <p className="mt-4 max-w-xl text-pretty text-sm leading-relaxed text-fg/80 sm:text-base">
              {locale === "zh" ? (
                <>
                  {FILM.titleEn} / 《{FILM.titleZh}》
                  <br />
                  导演：马特·里夫斯 · 北美定档：{FILM.releaseLabel} · {FILM.format}
                </>
              ) : (
                <>
                  {FILM.titleEn}
                  <br />
                  {`Director: Matt Reeves · Theatrical Release: ${FILM.releaseLabelEn} · Epic Crime Saga`}
                </>
              )}
            </p>
            <Countdown className="mt-8" />
            <HomeEntries isZh={locale === "zh"} peopleLabel={t.nav.people} caveLabel={t.home.exploreBatcave} />
          </div>
        </div>
      </section>

      {/* 01 / Prologue · 完整背景序言（带暗调雪景氛围过渡） */}
      <section ref={prologueRef} className="relative isolate overflow-hidden border-b border-fg/10">
        <img
          ref={prologueBgRef}
          src="/media/p2-snow1.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="home-prologue-bg pointer-events-none absolute inset-0 size-full object-cover opacity-55 brightness-110 contrast-110"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg/80 via-bg/35 to-bg/85" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-bg/75 via-bg/20 to-transparent" />

        <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-16 lg:py-20">
          <div data-reveal>
            <p className="text-sm tracking-[0.32em]">
              <Kicker no="01">Prologue</Kicker>
            </p>
            <h2 className="mt-3 font-sans text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              {locale === "zh"
                ? "洪水退去，哥谭市即将迎来严苛寒冬。"
                : "As the floodwaters recede, Gotham faces a brutal winter."}
            </h2>
          </div>
          <div className="space-y-6" data-reveal>
            <p className="text-pretty leading-relaxed text-muted sm:text-base">
              {locale === "zh"
                ? `前作《新蝙蝠侠》（The Batman）以谜语人引爆防洪大坝、暴洪淹没哥谭落幕；而在衍生限定剧《企鹅人》（The Penguin）中，奥兹·科布（Oz Cobb）夺取地下黑道王座数周后，整座城市步入严酷凛冬，《新蝙蝠侠2》（The Batman: Part II）的故事由此正式拉开帷幕。续集以「Semper Vigilans」（永远警惕）为项目代号在英国展开主摄影。2026 年 10 月 16 日，华纳兄弟与 DC Studios 宣布史蒂文·索德伯格进组，协助马特·里夫斯完成最后数周主体拍摄，北美档期仍为 ${FILM.releaseLabel}。`
                : `The Batman (2022) concluded with the seawall breach submerging Gotham under catastrophic floods. Following Oz Cobb's rise to the underworld throne in The Penguin, the city plunges into a bitter winter as The Batman: Part II unfolds. Principal photography began in the UK under the production codename 'Semper Vigilans'. On October 16, 2026, Warner Bros. and DC Studios said Steven Soderbergh is helping Matt Reeves finish the final weeks of principal photography, and the ${FILM.releaseLabelEn} release date stands.`}
            </p>
            <p className="text-pretty leading-relaxed text-muted sm:text-base">
              {locale === "zh"
                ? "以此拍摄代号为名，Batman小站设立本期专题档案，持续追踪这部犯罪史诗的制作进程、片场实录与主创手记，并将《新蝙蝠侠》、《企鹅人》与续作暗线编织为一份长线推演的哥谭卷宗。"
                : "Named after the sequel's production codename, this dedicated BatcaveCN archive chronicles the making of the Batman Epic Crime Saga—weaving set dispatches, creator insights, and unfolding narrative threads into a living dossier of Gotham."}
            </p>
          </div>
        </div>
      </section>

      {/* 02 / Signals Hub · 三栏联动情报看板 */}
      <SignalsHub onSelectVideo={(video) => setActiveVideo(video)} />

      {/* 03 / Core Archives · 核心档案导航 */}
      <section className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-8 sm:pb-20">
        <div data-reveal>
          <p className="text-sm tracking-[0.32em]">
            <Kicker no="03">{t.home.coreLinksKicker}</Kicker>
          </p>
          <h2 className="mt-3 font-sans text-3xl font-black tracking-tight sm:text-4xl">
            {t.home.coreLinksTitle}
          </h2>
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {coreLinks.map((item) => (
            <li key={item.to}>
              <Link to={item.to} data-reveal="rule" className="archive-card group relative isolate block min-h-72 overflow-hidden border-t border-fg/25 [--reveal-rule:color-mix(in_oklab,var(--color-fg)_25%,transparent)]">
                <img
                  src={item.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 size-full object-cover brightness-[.8] grayscale-[.45] transition-[filter] duration-200 ease-out group-hover:brightness-95 group-hover:grayscale-0 group-focus-visible:brightness-95 group-focus-visible:grayscale-0"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <p className="text-xs tracking-[0.26em]">
                    <Kicker no={item.no}>{item.kicker}</Kicker>
                  </p>
                  <p className="mt-2 font-sans text-3xl font-black tracking-tight">{item.title}</p>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-fg/75">
                    {item.description}
                    {item.count ? <span className="whitespace-nowrap text-fg/55"> · {item.count}</span> : null}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 预告片/视频模态播放弹窗 */}
      {activeVideo && (
        <ArchiveModal label={activeVideo.title} onClose={() => setActiveVideo(null)}>
        <div
          data-modal-backdrop
          className="fixed inset-0 z-[100] flex items-center justify-center bg-bg/90 p-4 backdrop-blur-md"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative w-full max-w-4xl border border-fg/20 bg-surface p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-fg/10 px-2 pb-2.5">
              <p className="truncate font-sans text-sm font-bold tracking-tight text-fg">
                {activeVideo.title}
              </p>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                data-modal-close
                className="grid size-11 shrink-0 place-items-center text-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-fg"
                aria-label={locale === "zh" ? "关闭视频" : "Close Video"}
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="mt-2">
              <BiliPlayer video={activeVideo} />
            </div>
          </div>
        </div>
        </ArchiveModal>
      )}
    </main>
  );
}
