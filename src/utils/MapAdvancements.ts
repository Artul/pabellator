import { AdvancementRegistry } from "../data-models/advancements/AdvancementRegistry";

export function MapAdvancements(items: Item[]) {
  if (!items) {
    return [];
  }
  const advancementsByLevel = new Map();
  for (const item of Object.values(items)) {
    if (!item?.type) {
      continue;
    }
    const AdvancementModel = AdvancementRegistry[item.type].dataClass;
    if (!AdvancementModel) {
      continue;
    }
    if (!(item instanceof AdvancementModel)) {
      continue;
    }
    const tableEntries = item.toTableEntries();
    for (const entry of tableEntries) {
      if (!advancementsByLevel.has(entry.level)) {
        advancementsByLevel.set(entry.level, []);
      }
      advancementsByLevel.get(entry.level).push(entry);
    }
  }
  return Array.from(advancementsByLevel, ([level, advancements]) => ({
    level,
    advancements,
  })).sort((a, b) => a.level - b.level);
}
