import { getArchivePreview } from "@/lib/archive-connections";
import { timelineEventFromHash, localizeTimelineEvent } from "@/lib/timeline-connections";
import { ROOTS, CINEMA_ROOTS, RIDDLE_LORE } from "@/lib/roots";
import { RECAPS } from "@/data/recap";
import { TIMELINE_BEATS_EN } from "@/lib/i18n/recap-en";

import { LOG, PLOT } from "@/data/film";
import { getLocalizedLog, getLocalizedPlot } from "@/lib/i18n/dossier-en";
import { INTERVIEWS, SPEAKERS } from "@/data/interviews";
import { SORTED_SOCIAL_DROPS } from "@/lib/social";
import { MERCH } from "@/lib/merch";
import { BRUCE_JOURNALS } from "@/lib/cases";
import { BRUCE_JOURNALS_EN } from "@/lib/i18n/cases-en";
import { CITIES, THEMES } from "@/lib/craft";
import { getLocalizedTheme } from "@/lib/i18n/craft-en";

export const READING_STORAGE_KEY = "sv_reading_archive";
export const SAVED_LIMIT = 80;
export const RECENT_LIMIT = 12;
export type ReadingPosition = { href: string; y: number; anchor: string; offset: number; updated: number };
export type ReadingArchive = { saved: ReadingPosition[]; recent: ReadingPosition[] };
export const emptyReadingArchive = (): ReadingArchive => ({ saved: [], recent: [] });
const PAGES: Record<string, [string, string]> = {
  "/dossier": ["电影档案", "Film Dossier"],
  "/people": ["人物档案", "Characters"],
  "/places": ["哥谭地点", "Gotham Locations"],
  "/cases": ["重案卷宗与物证", "Cases & Evidence"],
  "/recap": ["前作回顾与时间线", "Recaps & Timeline"],
  "/roots": ["艺术溯源", "Roots & Lineage"],
  "/craft": ["幕后与视听", "Craft & Sound"],
  "/gear": ["探索蝙蝠洞", "Explore the Batcave"],
  "/interviews": ["人物访谈", "Interviews"],
  "/merch": ["官方周边与收藏品", "Collectibles"],
  "/gallery": ["剧照与片场画廊", "Stills & Set Gallery"],
  "/map": ["哥谭地图", "Gotham Map"],
};
const CHAPTERS: Record<string, [string, string]> = {
  "gotham-timeline": ["哥谭时间线", "Gotham Timeline"],
  comics: ["漫画考据", "Comic Inspirations"], cinema: ["影史拉片", "Cinema Lineage"],
  riddles: ["谜题考据", "Riddle Decodes"], lore: ["城市暗线", "City Lore"], method: ["考据分级", "Reference Tiers"],
  biography: ["生平", "Biography"], appearances: ["出场", "Appearances"],
  quotes: ["访谈", "Interviews"], relations: ["关系", "Relations"], places: ["地点", "Locations"], stills: ["剧照", "Stills"],
  facts: ["基本信息", "Film Facts"], plot: ["故事线索", "Story Clues"], cast: ["演员阵容", "Cast"],
  log: ["拍摄日志", "Shoot Log"], social: ["主创社媒", "Filmmaker Social Posts"],
  predecessor: ["前作档案", "The 2022 Film"], features: ["前作资料", "Film Features"], drama: ["制作历程", "Production History"],
  journal: ["布鲁斯夜巡日记", "Bruce's Journal"], score: ["配乐", "Score"],
  "soundtrack-list": ["原声音乐", "Soundtrack"], lens: ["光影摄影", "Cinematography"],
  board: ["续集各方格局", "Part II Status Board"], batcave: ["蝙蝠洞", "Batcave"],
  workbench: ["工作台", "Workbench"], "batsuit-look": ["战衣形态", "Batsuit"],
};

export function readingLabel(href: string, locale: "zh" | "en") {
  const url = new URL(href, "https://archive.local");
  const path = url.pathname;
  const id = url.hash.slice(1);
  const language = locale === "zh" ? 0 : 1;
  const person = path.startsWith("/people/") ? getArchivePreview(`person:${path.split("/").pop()}`, locale) : null;
  const place = path.startsWith("/places/") ? getArchivePreview(`place:${path.split("/").pop()}`, locale) : null;
  const page = person?.title ?? place?.title ?? PAGES[path]?.[language] ?? "";
  const record = path === "/cases" ? getArchivePreview(`case:${id}`, locale) : path === "/gear" ? getArchivePreview(`gear:${id}`, locale) : null;
  const event = path === "/recap" ? timelineEventFromHash(id) : undefined;
  const work = path === "/roots" ? [...ROOTS, ...CINEMA_ROOTS, ...RIDDLE_LORE].find(item => item.id === id) : undefined;
  const recap = path === "/recap" ? RECAPS.find(item => item.id === id) : undefined;
  const log = path === "/dossier" ? LOG.find(item => item.id === id) : undefined;
  const plot = path === "/dossier" ? PLOT.find(item => item.id === id) : undefined;
  const social = path === "/dossier" ? SORTED_SOCIAL_DROPS.find(item => item.id === id) : undefined;
  const quote = path === "/interviews" ? INTERVIEWS.find(item => item.id === id) : undefined;
  const speaker = quote ? SPEAKERS.find(item => item.id === quote.speakerId) : undefined;
  const merch = path === "/merch" ? MERCH.flatMap(group => group.items).find(item => item.id === id) : undefined;
  const cover = path === "/merch" ? MERCH.flatMap(group => group.items.flatMap(item => item.covers ?? [])).find(item => item.id === id) : undefined;
  const merchGroup = path === "/merch" ? MERCH.find(group => group.id === id) : undefined;
  const journal = (path === "/cases" || path === "/gear") ? BRUCE_JOURNALS.find(item => item.id === id) : undefined;
  const theme = path === "/craft" ? THEMES.find(item => item.id === id) : undefined;
  const pin = path === "/craft" ? CITIES.flatMap(city => city.pins).find(item => item.id === id) : undefined;
  const shorten = (text: string) => text.length > 60 ? `${text.slice(0, 60)}…` : text;
  const chapter = record?.title ?? (event ? localizeTimelineEvent(event, locale).title : undefined)
    ?? (work ? (locale === "zh" ? work.title : work.titleEn) : undefined)
    ?? (recap ? (locale === "zh" ? recap.title : TIMELINE_BEATS_EN[id]?.title ?? recap.titleEn) : undefined)
    ?? (log ? getLocalizedLog(log, locale).title : undefined)
    ?? (plot ? shorten(getLocalizedPlot(plot, locale).text) : undefined)
    ?? (social ? `${locale === "zh" ? social.authorName : social.authorNameEn} · ${social.date}` : undefined)
    ?? (quote ? `${locale === "zh" ? speaker?.name ?? "主创" : speaker?.nameEn ?? "Filmmaker"} · ${shorten(locale === "zh" ? quote.quoteZh : quote.quoteEn)}` : undefined)
    ?? (merch ? (locale === "zh" ? merch.name : merch.nameEn) : undefined)
    ?? cover?.title
    ?? (merchGroup ? (locale === "zh" ? merchGroup.title : merchGroup.titleEn) : undefined)
    ?? (journal ? (locale === "zh" ? journal.title : BRUCE_JOURNALS_EN[id]?.title) : undefined)
    ?? (theme ? getLocalizedTheme(theme, locale).title : undefined)
    ?? (pin ? (locale === "zh" ? pin.name : pin.nameEn) : undefined)
    ?? CHAPTERS[id]?.[language] ?? "";
  return { title: chapter || page, page, chapter };
}

export function validReadingHref(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 900 || !value.startsWith("/") || value.startsWith("//") || /[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value, "https://archive.local");
    if (url.origin !== "https://archive.local" || !/^[a-zA-Z0-9_-]*$/.test(url.hash.slice(1))) return false;
    return Boolean(readingLabel(value, "zh").page);
  } catch { return false; }
}

export function parseReadingArchive(raw: string | null): ReadingArchive {
  try {
    const data = JSON.parse(raw ?? "null");
    if (data?.version !== 1) return emptyReadingArchive();
    const clean = (entries: unknown, limit: number) => {
      if (!Array.isArray(entries)) return [];
      const seen = new Set<string>();
      return entries.filter((entry): entry is ReadingPosition => {
        if (!entry || !validReadingHref(entry.href) || !Number.isFinite(entry.y) || entry.y < 0 || entry.y > 1e7 || !Number.isFinite(entry.offset) || Math.abs(entry.offset) > 1e7 || !Number.isFinite(entry.updated) || entry.updated < 0 || typeof entry.anchor !== "string" || !/^[a-zA-Z0-9_-]*$/.test(entry.anchor)) return false;
        const key = limit === RECENT_LIMIT ? new URL(entry.href, "https://archive.local").pathname : entry.href;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }).slice(0, limit);
    };
    return { saved: clean(data.saved, SAVED_LIMIT), recent: clean(data.recent, RECENT_LIMIT) };
  } catch { return emptyReadingArchive(); }
}

export function rememberReading(archive: ReadingArchive, position: ReadingPosition): ReadingArchive {
  const path = new URL(position.href, "https://archive.local").pathname;
  return { ...archive, recent: [position, ...archive.recent.filter(entry => new URL(entry.href, "https://archive.local").pathname !== path)].slice(0, RECENT_LIMIT) };
}
export function toggleSavedReading(archive: ReadingArchive, position: ReadingPosition): ReadingArchive {
  return { ...archive, saved: archive.saved.some(entry => entry.href === position.href)
    ? archive.saved.filter(entry => entry.href !== position.href)
    : [position, ...archive.saved].slice(0, SAVED_LIMIT) };
}
