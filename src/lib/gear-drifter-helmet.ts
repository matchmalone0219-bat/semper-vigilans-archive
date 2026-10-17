import { DRIFTER_REGIONS, DRIFTER_TURNTABLE, DRIFTER_VIEWS } from "./gear-drifter-turntable";

export const DRIFTER_HELMET_TURNTABLE = {
  ...DRIFTER_TURNTABLE,
  src: "/media/gear-archive/turntable-drifter-helmet-reconstruction.webp",
  modelSrc: "/media/gear-archive/turntable-drifter-clay-helmet.png",
};
export const DRIFTER_HELMET_REGIONS = [
  { id: "helmet", name: { zh: "摩托头盔", en: "Motorcycle helmet" } },
  { id: "visor", name: { zh: "头盔内置镜片", en: "Helmet inner shield" } },
  ...DRIFTER_REGIONS.filter((item) => !["cap", "eyes"].includes(item.id)),
];
type View = typeof DRIFTER_VIEWS[number];
// The sibling image preserves the approved body layout; head and lowered-hood
// boundaries are traced separately in the helmet sheet's native coordinates.
const HEAD_REGIONS: View["regions"][] = [
  {
    helmet: { path: "M148 97 L151 62 Q163 19 204 16 Q247 15 264 54 L274 79 L275 114 L268 140 L255 161 L226 181 L204 181 L180 166 L163 145 L151 126 Z", focus: [211, 98], exclude: ["visor"] },
    visor: { path: "M159 86 L172 79 L195 76 L219 76 L242 79 L259 87 L258 108 L249 119 L235 124 L221 116 L210 115 L198 125 L180 125 L163 116 L158 101 Z", focus: [209, 101] },
    hood: { path: "M146 135 L158 136 L169 153 L184 170 L204 182 L227 183 L251 168 L267 138 L280 144 L291 164 L289 182 L269 196 L244 212 L211 217 L181 204 L157 192 L138 172 L134 153 Z", focus: [210, 193], exclude: ["helmet", "face-cover"] },
    "face-cover": { path: "M176 166 L194 176 L210 181 L228 181 L243 176 L253 167 L247 188 L233 199 L217 210 L203 205 L186 193 Z", focus: [217, 192] },
  },
  {
    helmet: { path: "M477 90 L481 62 Q496 17 540 16 Q582 18 607 56 L618 87 L620 125 L606 151 L580 171 L545 185 L523 175 L508 160 L496 142 L486 124 L478 109 L465 96 L459 94 L463 86 Z", focus: [552, 94], exclude: ["visor"] },
    visor: { path: "M491 86 L504 81 L527 78 L547 77 L563 84 L568 96 L564 115 L553 126 L538 130 L526 122 L513 124 L501 130 L493 121 L487 106 Z", focus: [532, 103] },
    hood: { path: "M526 174 L543 184 L572 174 L591 161 L611 133 L625 122 L640 130 L648 150 L661 157 L670 177 L654 186 L629 193 L606 205 L578 214 L558 216 L539 201 L526 191 Z", focus: [597, 190], exclude: ["helmet", "face-cover"] },
    "face-cover": { path: "M522 171 L541 183 L563 181 L583 174 L604 158 L597 181 L580 196 L566 205 L550 212 L537 199 Z", focus: [559, 192] },
  },
  {
    helmet: { path: "M867 79 L872 56 Q891 13 941 18 Q981 23 1004 58 L1014 88 L1016 113 L1002 122 L980 134 L956 148 L933 164 L908 179 L892 173 L880 155 L871 135 L867 116 L868 103 L856 94 L839 92 L836 85 L847 79 Z", focus: [947, 88], exclude: ["visor"] },
    visor: { path: "M872 87 L887 80 L903 81 L917 87 L919 102 L911 116 L896 123 L884 121 L875 113 L871 100 Z", focus: [895, 100] },
    hood: { path: "M1010 114 L1021 123 L1037 125 L1043 148 L1047 155 L1044 171 L1022 178 L996 181 L973 185 L949 198 L930 204 L914 194 L909 180 L930 169 L956 150 L979 133 L998 123 Z", focus: [982, 171], exclude: ["helmet", "face-cover"] },
    "face-cover": { path: "M909 178 L928 166 L947 156 L966 144 L960 166 L946 181 L932 199 L919 203 L913 190 Z", focus: [935, 177] },
  },
  {
    helmet: { path: "M1278 102 L1281 67 Q1290 27 1331 18 Q1374 9 1400 39 L1416 72 L1423 105 L1419 131 L1405 136 L1381 126 L1355 119 L1328 119 L1302 128 L1288 135 L1280 122 Z", focus: [1349, 76] },
    hood: { path: "M1289 131 L1311 122 L1333 119 L1355 120 L1382 126 L1406 136 L1419 131 L1424 151 L1430 163 L1416 179 L1394 183 L1360 178 L1321 183 L1288 172 L1272 158 L1277 144 Z", focus: [1349, 154], exclude: ["helmet", "backpack"] },
  },
];
export const DRIFTER_HELMET_VIEWS: View[] = DRIFTER_VIEWS.map((view, index) => {
  const regions = Object.fromEntries(Object.entries(view.regions)
    .filter(([id]) => !["cap", "hood", "eyes", "face-cover"].includes(id))
    .map(([id, shape]) => [id, id === "jacket" ? { ...shape, exclude: ["hood", "helmet", "backpack"] } : shape]));
  return { ...view, regions: { ...regions, ...HEAD_REGIONS[index] } };
});
