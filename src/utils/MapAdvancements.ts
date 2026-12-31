import { AdvancementRegistry } from "../data-models/advancements/AdvancementRegistry";
import { AdvancementData } from "../data-models/advancements/AdvancementData";

export interface IAdvancementGroup {
  readonly level: number;
  readonly advancements: Array<AdvancementData>;
}

export function MapAdvancements(items: Item[]): Array<IAdvancementGroup> {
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
