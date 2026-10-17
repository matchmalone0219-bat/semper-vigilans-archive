export const TOP_MAKERS = [
  { labelZh: "Hot Toys", labelEn: "Hot Toys", match: "Hot Toys" },
  { labelZh: "InArt", labelEn: "InArt", match: "INART" },
  { labelZh: "Prime 1 Studio", labelEn: "Prime 1 Studio", match: "Prime 1 Studio" },
  { labelZh: "McFarlane", labelEn: "McFarlane", match: "McFarlane" },
  { labelZh: "乐高 LEGO", labelEn: "LEGO", match: "乐高" },
  { labelZh: "Knight Models", labelEn: "Knight Models", match: "Knight Models" },
  { labelZh: "Spin Master", labelEn: "Spin Master", match: "Spin Master" },
  { labelZh: "Factory Ent.", labelEn: "Factory Ent.", match: "Factory Entertainment" },
  { labelZh: "Mondo", labelEn: "Mondo", match: "Mondo" },
  { labelZh: "Fossil", labelEn: "Fossil", match: "Fossil" },
] as const;

export function parseMerchFilters(raw: Record<string, unknown>): {
  q?: string;
  maker?: string;
  view?: "grid";
} {
  return {
    q: typeof raw.q === "string" && raw.q.length ? raw.q : undefined,
    maker: typeof raw.maker === "string" && TOP_MAKERS.some((maker) => maker.match === raw.maker)
      ? raw.maker : undefined,
    view: raw.view === "grid" ? "grid" : undefined,
  };
}
