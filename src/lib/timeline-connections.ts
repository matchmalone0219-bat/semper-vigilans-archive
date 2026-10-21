import { GOTHAM, type GothamBeat } from "@/data/recap";
import { GOTHAM_ERAS_EN } from "@/lib/i18n/recap-en";
import type { ArchiveKey } from "@/lib/archive-connections";

// IDs are independent of list order; links refer to the people and places named
// in each existing event. Production observations retain their original source.
export const TIMELINE_CONNECTIONS: Record<string, { id: string; archives: ArchiveKey[] }> = {
  "阿卡姆家族惨剧与隐秘病史": { id: "arkham-family", archives: ["person:martha", "place:arkham"] },
  "爱德华被遗弃于孤儿院": { id: "edward-orphanage", archives: ["person:edward", "place:orphanage", "place:arkham"] },
  "旧韦恩庄园捐建为孤儿院": { id: "wayne-orphanage", archives: ["person:thomas", "person:martha", "person:bruce", "place:orphanage"] },
  "托马斯参选市长并成立「新生」基金": { id: "renewal-fund", archives: ["person:thomas", "person:edward", "person:bruce", "place:orphanage"] },
  "托马斯委托法尔科内施压记者": { id: "elliott-murder", archives: ["person:thomas", "person:martha", "person:carmine"] },
  "韦恩夫妇在剧院后巷遇刺身亡": { id: "wayne-murders", archives: ["person:thomas", "person:martha", "person:bruce", "place:park-row"] },
  "爱德华求助「新生」基金屡遭拒绝": { id: "renewal-rejections", archives: ["person:edward", "place:orphanage"] },
  "布鲁斯发现地下废弃火车站台": { id: "wayne-terminus", archives: ["person:bruce", "place:wayne-tower", "place:cave"] },
  "化名「保罗」参加地下直线竞速赛": { id: "bruce-racing", archives: ["person:bruce"] },
  "阿尔弗雷德的格斗与人生警醒": { id: "alfred-training", archives: ["person:alfred", "person:bruce"] },
  "爱德华送餐遇险萌生阶级报复": { id: "edward-revenge", archives: ["person:edward"] },
  "蝙蝠侠以「复仇」之名巡行街头": { id: "year-one-patrol", archives: ["person:bruce", "person:gordon", "gear:suit", "gear:contact-lens"] },
  "爱德华入职 KTMJ 司法会计所": { id: "ktmj-accounting", archives: ["person:edward"] },
  "收容所假账与后巷目击蝙蝠侠": { id: "year-one-issue-1", archives: ["person:edward", "person:bruce", "person:annika", "place:iceberg"] },
  "查明法尔科内毒品洗钱与警界腐败": { id: "year-one-issue-2", archives: ["person:edward", "person:carmine", "person:kenzie", "place:gcpd"] },
  "「新生」基金黑幕与信仰幻灭": { id: "year-one-issue-3", archives: ["person:edward", "person:mitchell", "person:savage", "person:colson", "person:thomas"] },
  "自制绿色伪装与创立 rataalada 网站": { id: "year-one-issue-4", archives: ["person:edward", "place:riddler-room", "place:iceberg"] },
  "手写加密日志与绘制炸坝水患蓝图": { id: "year-one-issue-5", archives: ["person:edward", "place:seawall"] },
  "逼死上司斯通与潜入市长官邸": { id: "year-one-issue-6", archives: ["person:edward", "person:mitchell"] },
  "市长唐·米切尔在官邸惨遭杀害": { id: "mitchell-murder", archives: ["case:case-01-mitchell", "person:mitchell", "person:edward", "person:gordon", "person:bruce"] },
  "局长萨维奇遇害与检察官项圈炸弹": { id: "savage-colson", archives: ["case:case-02-savage", "case:case-03-colson", "person:savage", "person:colson", "person:carmine"] },
  "突袭冰山俱乐部与公路极速追车": { id: "iceberg-chase", archives: ["place:iceberg", "person:bruce", "person:gordon", "person:oz", "gear:car"] },
  "安妮卡遇害与告密者法尔科内被狙": { id: "annika-falcone", archives: ["case:case-04-annika", "person:annika", "person:selina", "person:carmine", "person:edward", "place:iceberg"] },
  "防洪大堤被毁与哥谭体育馆决战": { id: "seawall-siege", archives: ["case:case-05-flood", "place:seawall", "place:gsg", "person:edward", "person:bella", "place:arkham"] },
  "割断高压电缆与点燃希望照明弹": { id: "flood-rescue", archives: ["place:gsg", "person:bruce", "gear:chest-blade", "gear:light-flare"] },
  "瑟琳娜离城与阿卡姆的笑声": { id: "batman-epilogue", archives: ["person:selina", "person:bruce", "person:gordon", "person:joker", "person:edward", "place:arkham", "gear:signal"] },
  "毒品供应链真空与奥兹野心自立": { id: "oz-power-vacuum", archives: ["person:oz", "person:carmine"] },
  "索菲亚获释回归并清洗家族": { id: "sofia-return", archives: ["person:sofia", "person:carmine", "person:oz", "place:arkham", "place:falcone"] },
  "收留维克托为心腹副手": { id: "victor-recruited", archives: ["person:oz", "person:victor"] },
  "马罗尼猝死与皇冠角地下基地被炸": { id: "crown-point-war", archives: ["place:crown-point", "person:oz", "person:maroni", "person:sofia"] },
  "奥兹灭口维克托登顶黑道王座": { id: "victor-murder", archives: ["person:oz", "person:victor"] },
  "索菲亚再入阿卡姆与信号灯重现": { id: "penguin-epilogue", archives: ["person:sofia", "person:selina", "person:oz", "place:arkham", "gear:signal"] },
  "严寒风雪笼罩灾后哥谭": { id: "winter-gotham", archives: [] },
  "阿尔弗雷德雪地复苏布鲁斯": { id: "winter-alfred", archives: ["person:alfred", "person:bruce"] },
  "战车在积雪街道避让货车": { id: "winter-car", archives: [] },
  "金斯顿桥下受损战车与特技套件": { id: "kingston-stunts", archives: [] },
  "GCPD 摩托追逐与带血战衣": { id: "winter-bike", archives: ["person:bruce"] },
  "企鹅人确认回归": { id: "oz-part-two", archives: ["person:oz"] },
  "多位新卡司加盟，角色待公布": { id: "part-two-cast", archives: [] },
  "斯坦谈续集质感与拍摄周期": { id: "stan-interview", archives: [] },
  "伦敦法院外抗议：布鲁斯被护送穿过人群": { id: "london-protests", archives: ["person:bruce", "person:gordon"] },
  "现行北美院线档期": { id: "part-two-release", archives: [] },
};

export type TimelineEvent = GothamBeat & { id: string; eraIndex: number; beatIndex: number; archives: ArchiveKey[] };
export const TIMELINE_EVENTS: TimelineEvent[] = GOTHAM.flatMap((era, eraIndex) => era.beats.map((beat, beatIndex) => ({
  ...beat,
  id: TIMELINE_CONNECTIONS[beat.title]?.id ?? `era-${eraIndex}-event-${beatIndex}`,
  archives: TIMELINE_CONNECTIONS[beat.title]?.archives ?? [],
  eraIndex,
  beatIndex,
})));
export function localizeTimelineEvent(event: TimelineEvent, locale: "zh" | "en"): TimelineEvent {
  const en = GOTHAM_ERAS_EN[event.eraIndex]?.beats[event.beatIndex];
  return locale === "en" && en ? { ...event, ...en } : event;
}
export function timelineEventFromHash(hash: string): TimelineEvent | undefined {
  return TIMELINE_EVENTS.find(event => `timeline-${event.id}` === hash.replace(/^#/, ""));
}
