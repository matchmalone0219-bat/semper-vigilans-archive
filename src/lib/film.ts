import { FILM, LOG, type LogEntry } from "@/data/film";
import { useI18nStore } from "@/lib/i18n/store";

const PAGE_TITLES_EN: Record<string, string> = {
  "电影档案": "Film Dossier",
  "人物名册": "Characters",
  "人物": "Character",
  "哥谭地点": "Gotham Locations",
  "地点": "Location",
  "探索蝙蝠洞": "Explore the Batcave",
  "重案卷宗与现场物证": "Case Files & Evidence",
  "官方周边与收藏品": "Collectibles",
  "谜语人终端与密码本": "Rataalada & Ciphers",
  "艺术溯源 · 漫画考据与影史拉片": "Comics & Cinema Roots",
  "等他回到哥谭": "Waiting for His Return to Gotham",
  "前作回顾与时间线": "Recap & Timeline",
  "剧照与片场画廊": "Stills & Set Gallery",
  "幕后视听与取景巡礼": "Craft & Filming Locations",
  "人物访谈": "Interviews",
  "全站搜索": "Archive Search",
};

export function pageTitle(page?: string, pageEn?: string) {
  const en = useI18nStore.getState().locale === "en";
  if (page) return `${en ? pageEn ?? PAGE_TITLES_EN[page] ?? page : page} · ${FILM.siteName}`;
  return en
    ? `BatcaveCN · ${FILM.titleEn} Archive · ${FILM.siteName}`
    : `Batman小站《${FILM.titleZh}》专题档案 · ${FILM.siteName}`;
}

export function siteDescription() {
  return useI18nStore.getState().locale === "en"
    ? `A BatcaveCN archive for ${FILM.titleEn}: production updates, set reports, interviews, characters, locations, equipment and creative roots. In North American theaters ${FILM.releaseLabelEn}.`
    : `Batman小站旗下《新蝙蝠侠2》专题档案，持续整理制作动态、片场记录、主创访谈、人物关系与系列资料。北美定档 ${FILM.releaseLabel}。`;
}

export function logImages(entry: LogEntry): string[] {
  if (entry.images && entry.images.length > 0) return entry.images;
  return entry.image ? [entry.image] : [];
}

/** Poster for a log video — never the same still used as the shoot-card cover. */
export function logVideoPoster(entry: LogEntry): string {
  if (entry.video?.poster) return entry.video.poster;
  const imgs = logImages(entry);
  if (entry.kind === "shoot" && imgs.length > 1) return imgs[1];
  if (entry.kind !== "shoot" && entry.image) return entry.image;
  return "/media/log/p2-camera-test.jpg";
}

/** Carousel stills with the video poster stripped when it would otherwise duplicate. */
export function logCarouselImages(entry: LogEntry): string[] {
  const imgs = logImages(entry);
  if (!entry.video) return imgs;
  const poster = logVideoPoster(entry);
  if (imgs.length === 1 && imgs[0] === poster) return [];
  return imgs.filter((src) => src !== poster);
}

export function latestLog(now = Date.now()): LogEntry {
  const past = LOG.filter((e) => !e.upcoming && new Date(`${e.iso}T12:00:00Z`).getTime() <= now);
  return past[past.length - 1] ?? LOG[0];
}
