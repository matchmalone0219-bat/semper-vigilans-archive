import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n";

type SourceLinkProps = {
  label: string;
  href?: string;
  tier?: "official" | "press" | "set" | "archive";
  verifiedAt?: string;
  className?: string;
};

const TIER_META = {
  official: {
    label: { zh: "官方资料", en: "Official" },
    dot: "bg-emerald-400",
    variant: "official" as const,
    tooltip: {
      zh: "官方信源 // 导演个人账号、制片厂公报或官方展陈实录",
      en: "Official source // Director posts, studio announcements, or official exhibition records",
    },
  },
  press: {
    label: { zh: "媒体报道", en: "Press" },
    dot: "bg-sky-400",
    variant: "press" as const,
    tooltip: {
      zh: "媒体信源 // 主流影视期刊采写、现场专访或官方通告",
      en: "Trade press // Major entertainment journalism, interviews, or official press releases",
    },
  },
  set: {
    label: { zh: "片场记录", en: "On Set" },
    dot: "bg-amber-400",
    variant: "set" as const,
    tooltip: {
      zh: "片场记录 // 外景目击路透、特技拍摄影像或市政交通管制记录",
      en: "Set report // Location sightings, stunt footage, or municipal filming notices",
    },
  },
  archive: {
    label: { zh: "实物记录", en: "Archive" },
    dot: "bg-violet-400",
    variant: "archive" as const,
    tooltip: {
      zh: "收藏档案 // 二手实物、藏家实拍、历史零售页或收藏目录",
      en: "Archive record // Physical items, collector photos, historical listings, or catalogs",
    },
  },
} as const;

export function SourceLink({ label, href, tier, className }: SourceLinkProps) {
  const { locale } = useI18n();
  const meta = tier ? TIER_META[tier] : null;

  return (
    <div className={cn("mt-2 flex flex-wrap items-center gap-2 text-xs leading-relaxed text-muted", className)}>
      {meta ? (
        <span title={meta.tooltip[locale]}>
          <Badge variant={meta.variant} dotColor={meta.dot} size="sm">
            {meta.label[locale]}
          </Badge>
        </span>
      ) : null}
      {meta ? <span className="text-faint">·</span> : null}
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-fg underline decoration-fg/40 underline-offset-4 transition-colors hover:decoration-fg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg"
        >
          {label}
          <ExternalLink className="size-3 shrink-0 opacity-70" aria-hidden="true" />
        </a>
      ) : (
        <span>{label}</span>
      )}
    </div>
  );
}
