// The batsuit stage peels from the outside in. Only the current layer's parts are selectable;
// the cape is worn on the first layer and taken off for the rest.
// The kit sits on the armour, so it comes off before it.
export const SUIT_LAYERS = [
  { id: "cape", zh: "披风", en: "Cape", parts: ["cape"] },
  {
    id: "kit",
    zh: "装具",
    en: "Kit",
    parts: [
      "belt",
      "grapnel",
      "finger-taser",
      "throwing-spikes",
      "magnetic-charge",
      "adrenaline-injector",
      "light-flare",
      "sticky-bomb-gun",
      "surveillance-earpiece",
      "contact-lens",
    ],
  },
  { id: "armor", zh: "外甲", en: "Armour", parts: ["cowl", "chest-armor", "chest-blade", "shoulder-armor", "forearm-armor"] },
  { id: "base", zh: "底衣", en: "Base layer", parts: ["undersuit", "boots"] },
] as const;

// "gauntlet" is the loadout record for the same forearm plates.
const LAYER_ALIASES: Record<string, string> = { gauntlet: "forearm-armor" };

/** Index of the layer that holds a part, or -1 for records that are not on the figure. */
export function suitLayerOf(id: string) {
  const part = LAYER_ALIASES[id] ?? id;
  return SUIT_LAYERS.findIndex((layer) => (layer.parts as readonly string[]).includes(part));
}
