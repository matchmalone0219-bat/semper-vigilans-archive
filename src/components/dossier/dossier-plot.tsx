import { useMemo, useState } from "react";
import { CERTAINTY_LABEL, CONTENT_REVIEWED_AT, PLOT } from "@/data/film";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { SourceLink } from "@/components/source-link";
import { useI18n } from "@/lib/i18n";
import { getLocalizedPlot } from "@/lib/i18n/dossier-en";

export function DossierPlot() {
  const { locale, t } = useI18n();
  const [plotFilter, setPlotFilter] = useState<"all" | "confirmed" | "hint" | "rumor" | "debunked">("all");

  const plotCounts = useMemo(() => {
    const counts = { all: PLOT.length, confirmed: 0, hint: 0, rumor: 0, debunked: 0 };
    for (const p of PLOT) counts[p.tag]++;
    return counts;
  }, []);

  const filteredPlot = useMemo(() => {
    if (plotFilter === "all") return PLOT;
    return PLOT.filter((p) => p.tag === plotFilter);
  }, [plotFilter]);

  return (
    <div>
      {/* Plot Certainty Filter */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="font-display text-xs font-semibold tracking-[0.2em] text-faint uppercase mr-1">
          {locale === "zh" ? "确信度筛选:" : "Certainty Filter:"}
        </span>
        {(
          [
            { id: "all", label: locale === "zh" ? "全部线索" : "All Clues", count: plotCounts.all },
            { id: "confirmed", label: locale === "zh" ? "已确认" : "Confirmed", count: plotCounts.confirmed },
            { id: "hint", label: locale === "zh" ? "片场印证" : "Set Leaks", count: plotCounts.hint },
            { id: "rumor", label: locale === "zh" ? "传闻推测" : "Rumors", count: plotCounts.rumor },
            { id: "debunked", label: locale === "zh" ? "辟谣证伪" : "Debunked", count: plotCounts.debunked },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPlotFilter(tab.id)}
            aria-pressed={plotFilter === tab.id}
            className={cn(
              "archive-choice flex items-center gap-1.5 font-display text-xs tracking-[0.14em] uppercase",
              plotFilter === tab.id
                ? "font-bold"
                : "text-muted hover:text-fg",
            )}
          >
            <span>{tab.label}</span>
            <span className="font-mono text-2xs opacity-75">({tab.count})</span>
          </button>
        ))}
      </div>

      <ul className="mt-6 divide-y divide-fg/15 border-t border-fg/15">
        {filteredPlot.map((rawItem) => {
          const item = getLocalizedPlot(rawItem, locale);
          const debunked = item.tag === "debunked";
          return (
            <li key={item.id} id={item.id} className="scroll-mt-36">
              <article className="py-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={item.tag} className={debunked ? "no-underline" : undefined}>
                      {locale === "zh" ? CERTAINTY_LABEL[item.tag] : t.meta.certainty[item.tag]}
                    </Badge>
                  </div>
                </div>

                <p
                  className={cn(
                    "mt-3 text-pretty leading-relaxed",
                    debunked && "text-muted",
                  )}
                >
                  {item.text}
                </p>

                {item.source ? (
                  <SourceLink
                    label={item.source}
                    href={item.sourceUrl}
                    tier={item.sourceTier}
                    verifiedAt={CONTENT_REVIEWED_AT}
                  />
                ) : null}

                {debunked ? (
                  <div className="mt-5 border-t border-dashed border-fg/15 pt-4">
                    <p className="font-display text-2xs tracking-[0.28em] text-faint uppercase">
                      {locale === "zh" ? "证伪依据" : "DEBUNKING EVIDENCE"}
                    </p>
                    {item.debunkedNote ? (
                      <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">
                        {item.debunkedNote}
                      </p>
                    ) : null}
                    {item.debunkedSource ? (
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                        <SourceLink
                          label={item.debunkedSource}
                          href={item.debunkedSourceUrl}
                          tier={item.debunkedSourceTier}
                          className="mt-0"
                        />
                        {item.debunkedAt ? (
                          <span className="font-mono text-2xs tracking-wider text-faint">
                            {locale === "zh" ? `证伪 ${item.debunkedAt}` : `Debunked ${item.debunkedAt}`}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
