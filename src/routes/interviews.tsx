import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/lib/film";
import { parseInterviewFilters } from "@/lib/interview-filters";
import { SPEAKER_MAP } from "@/lib/interviews";
import {
  INTERVIEWS,
  SPEAKERS,
  WORK_LABEL,
  type InterviewWork,
} from "@/data/interviews";
import { useFilterFeedback } from "@/components/filter-feedback";
import { SourceLink } from "@/components/source-link";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/interviews")({
  validateSearch: parseInterviewFilters,
  head: () => ({
    meta: [{ title: pageTitle("人物访谈") }],
  }),
  component: Interviews,
});

const WORK_LABEL_EN: Record<InterviewWork, string> = {
  batman: "The Batman (2022)",
  penguin: "The Penguin (2024)",
  part2: "The Batman: Part II",
};

function Interviews() {
  const { locale } = useI18n();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const work = search.work ?? "all";
  const speaker = search.speaker ?? "all";
  const { statusRef, resultsRef } = useFilterFeedback(JSON.stringify([work, speaker]));
  const setWork = (value: "all" | InterviewWork) => void navigate({
    search: (prev) => ({ ...prev, work: value === "all" ? undefined : value }),
    resetScroll: false,
  });
  const setSpeaker = (value: string) => void navigate({
    search: (prev) => ({ ...prev, speaker: value === "all" ? undefined : value }),
    resetScroll: false,
  });
  const clearFilters = async () => {
    await navigate({ search: {}, resetScroll: false });
    document.getElementById("interview-project-all")?.focus();
  };

  const works = useMemo(
    () => [
      { id: "all" as const, label: locale === "zh" ? "全部" : "All Projects" },
      { id: "batman" as const, label: locale === "zh" ? "第一部" : "The Batman" },
      { id: "penguin" as const, label: locale === "zh" ? "企鹅人" : "The Penguin" },
      { id: "part2" as const, label: locale === "zh" ? "第二部" : "Part II" },
    ],
    [locale],
  );

  const quotes = useMemo(() => {
    return INTERVIEWS.filter(
      (q) =>
        (work === "all" || q.work === work) &&
        (speaker === "all" || q.speakerId === speaker),
    ).sort((a, b) => b.iso.localeCompare(a.iso));
  }, [work, speaker]);

  return (
    <main className="archive-refined archive-filter-feedback">
      <header className="relative isolate overflow-hidden border-b border-fg/10">
        <img
          src="/media/still-bruce.jpg"
          alt=""
          className="absolute inset-0 size-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/75 to-bg/40" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="font-display text-sm font-semibold tracking-[0.36em] text-blood uppercase">
            CAST & CREW / IN THEIR WORDS
          </p>
          <h1 className="mt-4 font-sans text-5xl font-black leading-none tracking-tight sm:text-7xl">
            {locale === "zh" ? "人物访谈" : "Interviews & Oral History"}
          </h1>
          <p className="mt-4 max-w-[42em] text-pretty leading-relaxed text-muted">
            {locale === "zh"
              ? "收录主演与核心主创在公开深度专访中关于《新蝙蝠侠》三部曲与《企鹅人》剧集的关键谈话实录。"
              : "Key quotes and reflections from principal cast and filmmakers across The Batman Epic Crime Saga."}
          </p>
          <p className="mt-4 max-w-[42em] text-xs leading-relaxed text-faint">
            {locale === "zh"
              ? "可按作品或发言人筛选。人物档案页也会链到对应条目。"
              : "Filter by project or speaker. Linked directly from corresponding character dossiers."}
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col gap-6 border-b border-fg/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-display text-sm font-semibold tracking-[0.32em] text-blood uppercase">
              Filter
            </p>
            <h2 className="mt-2 font-sans text-2xl font-black tracking-tight">
              {locale === "zh" ? "按作品 / 发言人" : "Filter by Project / Speaker"}
            </h2>
          </div>
          <p ref={statusRef} role="status" aria-live="polite" aria-atomic="true" className="text-sm text-faint">
            {quotes.length} {locale === "zh" ? "条" : "quotes"}
            {work !== "all"
              ? ` · ${locale === "zh" ? WORK_LABEL[work] : WORK_LABEL_EN[work]}`
              : null}
          </p>
        </div>

        <div role="group" aria-label={locale === "zh" ? "按作品筛选" : "Filter by project"} className="mt-6 flex flex-wrap gap-2">
          {works.map((item) => (
            <button
              key={item.id}
              id={item.id === "all" ? "interview-project-all" : undefined}
              type="button"
              onClick={() => setWork(item.id)}
              aria-pressed={work === item.id}
              className={cn(
                "archive-choice px-4 font-display text-xs font-semibold tracking-[0.22em] uppercase",
                work === item.id
                  ? "font-bold"
                  : "text-muted hover:text-fg",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div role="group" aria-label={locale === "zh" ? "按发言人筛选" : "Filter by speaker"} className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSpeaker("all")}
            aria-pressed={speaker === "all"}
            className={cn(
              "archive-choice px-4 font-display text-xs font-semibold tracking-[0.18em] uppercase",
              speaker === "all"
                ? "font-bold"
                : "text-muted hover:text-fg",
            )}
          >
            {locale === "zh" ? "全部发言人" : "All Speakers"}
          </button>
          {SPEAKERS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSpeaker(s.id)}
              aria-pressed={speaker === s.id}
              className={cn(
                "archive-choice px-4 font-display text-xs font-semibold tracking-[0.18em] uppercase",
                speaker === s.id
                  ? "font-bold"
                  : "text-muted hover:text-fg",
              )}
            >
              {locale === "zh" ? s.name : s.nameEn}
            </button>
          ))}
        </div>

        <div ref={resultsRef} className="archive-filter-results">
        {quotes.length === 0 ? (
          <div className="mt-12 border-t border-fg/15 pt-8">
            <p className="text-muted">
              {locale === "zh" ? "当前筛选条件下暂无访谈记录。" : "No interview entries found for this filter."}
            </p>
            <button type="button" onClick={clearFilters} className="archive-choice mt-4 text-sm text-blood underline underline-offset-4">
              {locale === "zh" ? "清除筛选" : "Clear filters"}
            </button>
          </div>
        ) : (
          <ul className="mt-12 space-y-12">
            {quotes.map((q) => {
              const who = SPEAKER_MAP[q.speakerId];
              return (
                <li key={q.id} id={q.id} className="scroll-mt-24 border-t border-fg/10 pt-8">
                  <div className="grid gap-6 lg:grid-cols-[8rem_1fr] lg:gap-10">
                    {who.portrait ? (
                      who.personId ? (
                        <Link to="/people/$id" params={{ id: who.personId }} className="shrink-0">
                          <img
                            src={who.portrait}
                            alt={locale === "zh" ? who.name : who.nameEn}
                            className="aspect-square w-24 object-cover lg:w-full"
                          />
                        </Link>
                      ) : (
                        <img
                          src={who.portrait}
                          alt=""
                          className="aspect-square w-24 object-cover lg:w-full"
                        />
                      )
                    ) : null}
                    <article>
                      <p className="font-display text-xs font-semibold tracking-[0.28em] text-blood uppercase">
                        {locale === "zh" ? WORK_LABEL[q.work] : WORK_LABEL_EN[q.work]} · {q.date}
                      </p>
                      <p className="mt-2 font-sans text-lg font-black tracking-tight">
                        {locale === "zh" ? who.name : who.nameEn}
                        <span className="ml-2 text-sm font-normal text-muted">
                          {locale === "zh" ? who.role : (who.roleEn ?? who.role)}
                        </span>
                      </p>
                      <blockquote className="mt-4 max-w-3xl text-pretty text-lg leading-relaxed">
                        {locale === "zh" ? q.quoteZh : q.quoteEn}
                      </blockquote>
                      <p className="mt-4 max-w-[42em] text-pretty text-sm leading-relaxed text-faint italic">
                        {locale === "zh" ? q.quoteEn : q.quoteZh}
                      </p>
                      {q.note ? <p className="mt-3 max-w-[42em] text-sm text-muted">{q.note}</p> : null}
                      <SourceLink
                        label={q.outlet}
                        href={q.sourceUrl}
                        tier="press"
                        className="mt-4 text-xs text-faint"
                      />
                    </article>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        </div>
      </div>
    </main>
  );
}

