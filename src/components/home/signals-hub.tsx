import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Play, Quote } from "lucide-react";
import { FILM, LOG, type LogVideo } from "@/data/film";
import { Kicker } from "@/components/kicker";
import { INTERVIEWS } from "@/data/interviews";
import { SPEAKER_MAP } from "@/lib/interviews";
import { logVideoPoster } from "@/lib/film";
import { LATEST_SOCIAL_DROP, getRecentSocialDrops } from "@/lib/social";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n";
import { getLocalizedLog, getLocalizedLogVideoTitle } from "@/lib/i18n/dossier-en";

export function SignalsHub({
  onSelectVideo,
}: {
  onSelectVideo: (video: LogVideo) => void;
}) {
  const { locale } = useI18n();
  // 2. 最新制作动态：制作状态优先于片场路透，近期列表仍保留实拍进展。
  const shootLogs = LOG.filter((e) => e.kind === "shoot" && !e.upcoming);
  const productionLogs = LOG.filter(
    (e) => (e.kind === "shoot" || e.kind === "production") && !e.upcoming,
  );
  const latestProduction = productionLogs[productionLogs.length - 1] ?? LOG[0];
  const recentShoots = shootLogs.slice(-4).reverse();
  const localizedProduction = getLocalizedLog(latestProduction, locale);
  // A production-status entry (not a set report) leads the column with its own summary block.
  const productionPaused = latestProduction.kind === "production";

  // 1. 预告与影音：官方测试/预告优先，且不复用片场头条的封面
  const videoLogs = LOG.filter((e) => e.video && !e.upcoming);
  const featuredVideoEntry =
    [...videoLogs].reverse().find((e) => e.kind === "slate" || e.kind === "release") ??
    [...videoLogs].reverse().find((e) => e !== latestProduction && e.kind !== "shoot") ??
    [...videoLogs].reverse().find((e) => e !== latestProduction) ??
    videoLogs[videoLogs.length - 1];
  const featuredVideo: LogVideo = featuredVideoEntry?.video ?? {
    platform: "bilibili",
    bvid: "BV1BTKG6mEUQ",
    title: `DC《新蝙蝠侠2》首曝镜头 · 定档 ${FILM.releaseLabel}`,
  };
  const featuredVideoPoster = featuredVideoEntry
    ? logVideoPoster(featuredVideoEntry)
    : "/media/log/p2-camera-test.jpg";
  const localizedFeaturedVideo = featuredVideoEntry
    ? getLocalizedLog(featuredVideoEntry, locale)
    : null;
  const featuredVideoTitle = featuredVideoEntry
    ? getLocalizedLogVideoTitle(featuredVideoEntry, locale)
    : featuredVideo.title;
  const archiveVideos = videoLogs
    .filter((e) => e !== featuredVideoEntry)
    .slice(-3)
    .reverse();

  // 3. 主创发声与动态（深度专访 / 社媒动态）
  const [voiceTab, setVoiceTab] = useState<"interview" | "social">("interview");

  const sortedInterviews = [...INTERVIEWS].sort((a, b) => b.iso.localeCompare(a.iso));
  const latestInterview = sortedInterviews[0];
  const interviewSpeaker = latestInterview ? SPEAKER_MAP[latestInterview.speakerId] : null;

  const secondaryInterviewIds = ["pattinson-mymovies-direction", "farrell-sr-part2"] as const;
  const secondaryInterviews = secondaryInterviewIds
    .map((id) => INTERVIEWS.find((q) => q.id === id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  const featuredSocialDrop = LATEST_SOCIAL_DROP;
  const secondarySocialDrops = featuredSocialDrop
    ? getRecentSocialDrops(2, featuredSocialDrop.id)
    : [];

  const featuredSocialText = featuredSocialDrop
    ? (locale === "zh" ? featuredSocialDrop.textZh : featuredSocialDrop.textEn)
    : undefined;

  const latestSignalDate = [
    featuredVideoEntry?.date,
    latestProduction.date,
    latestInterview?.date,
    featuredSocialDrop?.date,
  ]
    .filter((date): date is string => Boolean(date))
    .sort()
    .at(-1);

  return (
    <section className="archive-refined signals-hub overflow-x-hidden border-b border-fg/10">
      <div className="mx-auto w-full max-w-6xl px-4 pt-14 pb-8 sm:px-6 sm:pt-18 sm:pb-10">
        <div className="flex flex-col gap-4 border-b border-fg/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs tracking-[0.32em]">
              <Kicker no="02">Signals Hub · {locale === "zh" ? "前线情报看板" : "Live Signals Hub"}</Kicker>
            </p>
            <h2 className="mt-2 font-sans text-2xl font-black tracking-tight sm:text-4xl">
              {locale === "zh"
                ? "预告影像 · 制作动态 · 人物专访"
                : "Teasers · Production Updates · Interviews"}
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-muted sm:text-sm">
            {locale === "zh"
              ? "从制作状态、英国外景到主创深度专访，集中追踪《新蝙蝠侠2》的最新进展。"
              : "From production status and UK set activity to creator interviews, follow the latest developments on The Batman: Part II."}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5 font-mono text-xs tracking-[0.14em] text-faint uppercase">
          <span className="inline-flex items-center gap-2 text-muted">
            <span className="signal-pulse-dot size-1.5 rounded-full bg-blood" aria-hidden="true" />
            Latest Signal
          </span>
          <span>
            {locale === "zh"
              ? `最新更新 · ${latestSignalDate ?? FILM.releaseLabel}`
              : `Latest update · ${latestSignalDate ?? FILM.releaseLabelEn}`}
          </span>
        </div>

        <div className="mt-6 grid min-w-0 items-start gap-8 md:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] xl:gap-6 xl:items-stretch">
          {/* 板块 1：预告与首曝影音 */}
          <article
            className="archive-record flex min-w-0 w-full max-w-full flex-col pt-5 md:col-span-2 xl:col-span-1 xl:justify-between xl:pb-5"
          >
            <div>
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <Kicker no="01" className="text-xs tracking-[0.22em]">
                  Video · {locale === "zh" ? "预告与影音" : "Videos & Teasers"}
                </Kicker>
                <span className="archive-meta">
                  {locale === "zh" ? "官方物料" : "OFFICIAL PROMO"}
                </span>
              </div>

              <h3 className="mt-3 text-balance font-sans text-xl font-black leading-tight tracking-tight text-fg">
                {localizedFeaturedVideo?.title ??
                  (locale === "en" ? "First Teaser Footage & Slate Preview" : "首曝镜头与定档前瞻")}
              </h3>
              <p className="mt-1 text-xs text-muted">
                {featuredVideoEntry?.date ?? FILM.releaseLabel} · {locale === "zh" ? "B 站高清转存" : "Bilibili HD Archive"}
              </p>

              <button
                type="button"
                aria-label={featuredVideoTitle}
                onClick={() => onSelectVideo(featuredVideo)}
                className="archive-image-entry group/video relative mt-4 block aspect-video w-full min-w-0 overflow-hidden bg-bg text-left lg:mt-5"
              >
                <img
                  src={featuredVideoPoster}
                  alt={featuredVideoTitle}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover/video:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="grid size-12 place-items-center bg-bg/85 text-fg backdrop-blur-sm transition-colors duration-200 group-hover/video:bg-blood sm:size-14">
                    <Play className="ml-0.5 size-4 fill-current sm:size-5" />
                  </div>
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3">
                  <span className="truncate pr-2 font-mono text-xs text-fg/90">
                    {featuredVideoTitle}
                  </span>
                  <span className="shrink-0 bg-bg/80 px-1.5 py-0.5 font-mono text-2xs text-faint">
                    Bilibili
                  </span>
                </div>
              </button>

              {/* 更多视频列表 */}
              <div className="mt-3.5 border-t border-fg/10 pt-3">
                <p className="font-display text-2xs font-semibold tracking-[0.2em] text-faint uppercase">
                  {locale === "zh" ? "收录影像片段" : "Recorded Footage Clips"}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {archiveVideos.map((entry, i) => (
                    <li key={entry.iso} className={i >= 2 ? "hidden sm:block" : undefined}>
                      <button
                        type="button"
                        onClick={() => entry.video && onSelectVideo(entry.video)}
                        className="archive-row-link flex min-h-11 w-full items-center gap-2 py-2 text-left"
                      >
                        <Play className="size-3 shrink-0 fill-current text-blood" />
                        <span className="min-w-0 flex-1 truncate text-xs text-muted">
                          {getLocalizedLogVideoTitle(entry, locale)}
                        </span>
                        <span className="shrink-0 font-mono text-2xs text-faint">{entry.date.slice(5)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 border-t border-fg/10 pt-4">
              <button
                type="button"
                onClick={() => onSelectVideo(featuredVideo)}
                className="flex min-h-11 w-full items-center justify-between font-display text-xs font-semibold tracking-[0.18em] text-blood-text uppercase transition-colors hover:text-fg"
              >
                <span className="inline-flex items-center gap-2">
                  <Play className="size-3 fill-current" aria-hidden="true" />
                  {locale === "zh" ? "播放最新影像" : "Play Latest Footage"}
                </span>
                <ArrowRight className="size-4" />
              </button>
            </div>
          </article>

          <div className="contents">
          {/* 板块 2：当前制作状态与近期片场进展 */}
          <article
            className="archive-record flex min-w-0 w-full max-w-full flex-col justify-between overflow-hidden pt-5 xl:pb-5"
          >
            <div>
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <Kicker no="02" className="text-xs tracking-[0.22em]">
                  Production · {locale === "zh" ? "制作动态" : "Production"}
                </Kicker>
                <span className="archive-meta">
                  {latestProduction.id === FILM.status.logId
                    ? (locale === "zh" ? FILM.status.zh : FILM.status.en)
                    : latestProduction.date}
                </span>
              </div>

              <h3 className="mt-3 line-clamp-3 font-sans text-xl font-black leading-tight tracking-tight text-fg">
                {localizedProduction.title}
              </h3>
              <p className="mt-1 text-xs text-muted">
                {localizedProduction.locationLabel}
              </p>

              {productionPaused ? (
                <Link
                  to="/dossier"
                  hash={latestProduction.id}
                  className="archive-row-link mt-3 block py-3"
                >
                  <p className="font-display text-2xs font-semibold tracking-[0.18em] text-faint uppercase">
                    {locale === "zh" ? "当前制作状态" : "Current Production Status"}
                  </p>
                  <p className="mt-2 line-clamp-4 text-xs leading-relaxed text-muted">
                    {localizedProduction.body}
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1 font-display text-2xs font-semibold tracking-[0.14em] text-muted uppercase">
                    {locale === "zh" ? "查看报道与制作日志" : "Open Report & Log"}
                    <ArrowRight className="size-3" />
                  </span>
                </Link>
              ) : (
                <Link
                  to="/dossier"
                  hash={latestProduction.id}
                  className="archive-image-entry group/shoot relative mt-3 block h-28 w-full min-w-0 overflow-hidden bg-elevated sm:h-32"
                >
                  <img
                    src={latestProduction.image ?? "/media/p2-snow1.jpg"}
                    alt={localizedProduction.title}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 size-full object-cover object-[center_28%] transition-transform duration-300 group-hover/shoot:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <span className="line-clamp-1 font-sans text-xs font-bold text-fg/90">
                      {locale === "zh"
                        ? `外景现场：${latestProduction.title}`
                        : `On-set: ${localizedProduction.title}`}
                    </span>
                  </div>
                </Link>
              )}

              {!productionPaused ? (
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                  {localizedProduction.body}
                </p>
              ) : null}

              {productionPaused ? (
                <Link
                  to="/notes/waiting-for-gotham"
                  className="group/note mt-3 flex items-center justify-between gap-3 border-y border-fg/10 py-3 transition-colors hover:border-fg/20"
                >
                  <span className="min-w-0">
                    <span className="block font-display text-2xs font-semibold tracking-[0.2em] text-faint uppercase">
                      {locale === "zh" ? "站长手记 · Editor's Note" : "Editor's Note"}
                    </span>
                    <span className="mt-1 block truncate text-xs font-bold text-fg transition-colors group-hover/note:text-blood">
                      {locale === "zh" ? "等他回到哥谭" : "Waiting for His Return to Gotham"}
                    </span>
                  </span>
                  <ArrowRight className="size-3.5 shrink-0 text-blood" />
                </Link>
              ) : null}

              {/* 近期关键进展列表 */}
              <div className="mt-3.5 border-t border-fg/10 pt-3">
                <p className="font-display text-2xs font-semibold tracking-[0.2em] text-faint uppercase">
                  {locale === "zh" ? "近期关键进展" : "Recent Developments"}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {recentShoots.map((entry) => (
                    <li key={entry.date + entry.title} className="text-xs">
                      <Link
                        to="/dossier"
                        hash={entry.id}
                        className="archive-row-link group/item flex min-h-11 items-start justify-between gap-2 py-2 text-muted hover:text-fg"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate transition-colors group-hover/item:text-blood">
                            {getLocalizedLog(entry, locale).title}
                          </span>
                          <span className="mt-0.5 block truncate text-xs leading-relaxed text-faint">
                            {getLocalizedLog(entry, locale).body}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-2xs text-faint">{entry.date.slice(5)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-3 pt-1">
              <Link
                to="/dossier"
                hash="log"
                className="flex min-h-11 items-center justify-between font-display text-xs font-semibold tracking-[0.16em] text-blood-text uppercase transition-colors hover:text-fg"
              >
                <span>{locale === "zh" ? "查阅完整制作日志" : "Explore Production Log"}</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </article>

          {/* 板块 3：主创发声与动态（深度专访 | 社媒动态） */}
          <article
            className="archive-record flex min-w-0 w-full max-w-full flex-col justify-between overflow-hidden pt-5 xl:pb-5"
          >
            <div>
              {/* 卡片头部与分段切换器 */}
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-fg/10 pb-2.5">
                <Kicker no="03" className="text-xs tracking-[0.22em]">
                  Voices · {locale === "zh" ? "主创发声" : "Creator Voices"}
                </Kicker>

                <div className="relative inline-grid grid-cols-2 items-center border border-fg/10 bg-bg/60 font-mono text-xs">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-blood transition-transform duration-200 ease-out motion-reduce:transition-none",
                      voiceTab === "social" ? "translate-x-full" : "translate-x-0",
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setVoiceTab("interview")}
                    aria-pressed={voiceTab === "interview"}
                    className={cn(
                      "archive-choice relative z-10 justify-center",
                      voiceTab === "interview"
                        ? "font-bold text-fg"
                        : "text-muted hover:text-fg"
                    )}
                  >
                    {locale === "zh" ? "深度专访" : "Interviews"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceTab("social")}
                    aria-pressed={voiceTab === "social"}
                    className={cn(
                      "archive-choice relative z-10 inline-flex items-center justify-center gap-1.5",
                      voiceTab === "social"
                        ? "font-bold text-fg"
                        : "text-muted hover:text-fg"
                    )}
                  >
                    <span>{locale === "zh" ? "社媒动态" : "Social Drops"}</span>
                  </button>
                </div>
              </div>

              {voiceTab === "interview" ? (
                <div key="interview" className="signal-tab-panel">
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-muted">
                      {locale === "zh" ? "媒体深度专访" : "In-Depth Interview"}
                    </span>
                    <span className="archive-meta">
                      {latestInterview?.outlet} · {latestInterview?.date}
                    </span>
                  </div>

                  {/* 头条人物卡片 */}
                  {interviewSpeaker ? (
                    <div className="mt-3 flex items-center gap-3 border-b border-fg/10 pb-3">
                      {interviewSpeaker.portrait ? (
                        <img
                          src={interviewSpeaker.portrait}
                          alt={locale === "en" ? (interviewSpeaker.nameEn || interviewSpeaker.name) : interviewSpeaker.name}
                          className="size-10 shrink-0 border border-fg/20 object-cover"
                        />
                      ) : null}
                      <div>
                        <h3 className="font-sans text-base font-black tracking-tight text-fg">
                          {locale === "en" ? (interviewSpeaker.nameEn || interviewSpeaker.name) : interviewSpeaker.name}
                        </h3>
                        <p className="text-xs text-muted">
                          {locale === "en" ? (interviewSpeaker.roleEn || interviewSpeaker.role) : interviewSpeaker.role}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  {/* 焦点核心金句 */}
                  {latestInterview ? (
                    <Link
                      to="/interviews"
                      hash={latestInterview.id}
                      aria-label={locale === "zh" ? "查看最新访谈详情" : "Read the latest interview"}
                      className="group/featured-quote mt-3 block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blood"
                    >
                      <Quote className="size-3.5 fill-current text-blood/70" />
                      <blockquote className="mt-1.5 text-pretty text-xs leading-relaxed text-fg/90">
                        {locale === "zh" ? (
                          `“${latestInterview.quoteZh.length > 76 ? `${latestInterview.quoteZh.slice(0, 76)}……` : latestInterview.quoteZh}”`
                        ) : (
                          `“${latestInterview.quoteEn}”`
                        )}
                      </blockquote>
                      {locale === "zh" && (
                        <p className="mt-2 text-xs leading-relaxed italic text-faint">
                          {latestInterview.quoteEn}
                        </p>
                      )}
                      <span className="mt-2 inline-flex items-center gap-1 font-display text-2xs font-semibold tracking-[0.15em] text-muted uppercase group-hover/featured-quote:underline">
                        {locale === "zh" ? "查看这条访谈" : "Read this interview"}
                        <ArrowRight className="size-3" aria-hidden="true" />
                      </span>
                    </Link>
                  ) : null}

                  {/* 更多主创观点精选 */}
                  <div className="mt-3 border-t border-fg/10 pt-3">
                    <p className="font-display text-2xs font-semibold tracking-[0.2em] text-faint uppercase">
                      {locale === "zh" ? "更多主创观点精选" : "Selected Creator Quotes"}
                    </p>
                    <ul className="mt-2 space-y-2">
                      {secondaryInterviews.slice(0, 2).map((q) => {
                        const spk = SPEAKER_MAP[q.speakerId];
                        return (
                          <li key={q.id} className="text-xs">
                            <Link
                              to="/interviews"
                              hash={q.id}
                              className="group/voice block text-muted hover:text-fg"
                            >
                              <div className="flex min-w-0 items-start justify-between gap-2 text-xs">
                                <span className="min-w-0 font-bold text-fg/90 transition-colors group-hover/voice:text-blood">
                                  {locale === "en" ? (spk?.nameEn ?? spk?.name ?? "Creator") : (spk?.name ?? "主创")}
                                  <span className="ml-1.5 font-normal text-faint">
                                    {locale === "en"
                                      ? (spk?.roleEn?.split(" / ")[0] ?? spk?.role.split(" / ")[0])
                                      : spk?.role.split(" / ")[0]}
                                  </span>
                                </span>
                                <span className="shrink-0 font-mono text-2xs text-faint">{q.date.slice(2)}</span>
                              </div>
                              <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted transition-colors group-hover/voice:text-fg">
                                {locale === "zh" ? `“${q.quoteZh}”` : `“${q.quoteEn}”`}
                              </p>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              ) : featuredSocialDrop ? (
                <div key="social" className="signal-tab-panel">
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate text-xs font-medium text-muted">
                        {locale === "zh" ? "主创社媒动态" : "Creator Social"}
                      </span>
                      <span className="archive-meta">
                        {featuredSocialDrop.sourceKind === "creator"
                          ? (locale === "zh" ? "主创账号" : "CREATOR ACCOUNT")
                          : (locale === "zh" ? "转载存档" : "REPOST ARCHIVE")}
                      </span>
                    </div>
                    <span className="archive-meta">
                      {featuredSocialDrop.platformLabel} · {featuredSocialDrop.date}
                    </span>
                  </div>

                  {/* 头条主创社媒卡片 */}
                  <div className="mt-3 flex items-center gap-3 border-b border-fg/10 pb-3">
                    {featuredSocialDrop.avatar ? (
                      <img
                        src={featuredSocialDrop.avatar}
                        alt={locale === "en" ? featuredSocialDrop.authorNameEn : featuredSocialDrop.authorName}
                        className="size-10 shrink-0 border border-fg/20 object-cover"
                      />
                    ) : (
                      <div className="flex size-10 shrink-0 items-center justify-center border border-fg/20 bg-elevated font-mono text-xs font-bold text-fg/80">
                        {featuredSocialDrop.authorNameEn.split(" ").map((w) => w[0]).join("")}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="truncate font-sans text-base font-black tracking-tight text-fg">
                          {locale === "en" ? featuredSocialDrop.authorNameEn : featuredSocialDrop.authorName}
                        </h3>
                      </div>
                      <p className="truncate text-xs text-muted">
                        <span className="font-mono text-faint">{featuredSocialDrop.authorHandle}</span>
                        <span className="mx-1 text-fg/20">·</span>
                        <span>{locale === "en" ? featuredSocialDrop.authorRoleEn : featuredSocialDrop.authorRole}</span>
                      </p>
                    </div>
                  </div>

                  {/* 焦点社媒动态正文 */}
                  <Link to="/dossier" hash={featuredSocialDrop.id}
                    aria-label={locale === "zh" ? "查看这条动态" : "Open this dispatch"}
                    className="archive-row-link mt-3 block">
                    {featuredSocialText ? (
                      <blockquote className="text-pretty text-xs leading-relaxed text-fg/90">
                        { `“${featuredSocialText}”` }
                      </blockquote>
                    ) : null}
                    {locale === "zh" && featuredSocialDrop.textZh && featuredSocialDrop.textEn ? (
                      <p className="mt-1.5 line-clamp-1 font-mono text-xs italic text-faint">
                        {featuredSocialDrop.textEn}
                      </p>
                    ) : null}
                    {(featuredSocialDrop.contextZh || featuredSocialDrop.contextEn) && (
                      <p className="mt-2 text-xs leading-relaxed text-muted">
                        {locale === "en" ? featuredSocialDrop.contextEn : featuredSocialDrop.contextZh}
                      </p>
                    )}
                    <span className="mt-2.5 inline-flex items-center gap-1 font-display text-xs font-semibold tracking-[0.15em] text-muted uppercase">
                      <span>{locale === "zh" ? "查看这条动态" : "Open this dispatch"}</span>
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </span>
                  </Link>

                  {/* 更多主创动态精选 */}
                  <div className="mt-3 border-t border-fg/10 pt-3">
                    <p className="font-display text-2xs font-semibold tracking-[0.2em] text-faint uppercase">
                      {locale === "zh" ? "近期主创动态精选" : "Recent Creator Drops"}
                    </p>
                    <ul className="mt-2 space-y-2">
                      {secondarySocialDrops.slice(0, 2).map((drop) => (
                        <li key={drop.id} className="text-xs">
                          <Link
                            to="/dossier"
                            hash={drop.id}
                            className="group/drop block text-muted hover:text-fg"
                          >
                            <div className="flex min-w-0 items-start justify-between gap-2 text-xs">
                              <span className="min-w-0 font-bold text-fg/90 transition-colors group-hover/drop:text-blood">
                                {locale === "en" ? drop.authorNameEn : drop.authorName}
                                <span className="ml-1.5 font-mono text-2xs font-normal text-faint">
                                  {drop.authorHandle}
                                </span>
                              </span>
                              <span className="shrink-0 font-mono text-2xs text-faint">{drop.date.slice(2)}</span>
                            </div>
                            <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted transition-colors group-hover/drop:text-fg">
                              {locale === "zh"
                                ? (drop.textZh ? `“${drop.textZh}”` : drop.contextZh)
                                : (drop.textEn ? `“${drop.textEn}”` : drop.contextEn)}
                            </p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-3 pt-1">
              {voiceTab === "interview" ? (
                <Link
                  to="/interviews"
                  className="flex min-h-11 items-center justify-between font-display text-xs font-semibold tracking-[0.16em] text-blood-text uppercase transition-colors hover:text-fg"
                >
                  <span>{locale === "zh" ? "查阅全部人物专访" : "Explore All Interviews"}</span>
                  <ArrowRight className="size-4" />
                </Link>
              ) : (
                <Link
                  to="/dossier"
                  hash="social"
                  className="flex min-h-11 items-center justify-between font-display text-xs font-semibold tracking-[0.16em] text-blood-text uppercase transition-colors hover:text-fg"
                >
                  <span>{locale === "zh" ? "查阅全部主创社媒" : "Explore Creator Posts"}</span>
                  <ArrowRight className="size-4" />
                </Link>
              )}
            </div>
          </article>
          </div>
        </div>
      </div>
    </section>
  );
}
