import { AdvancementRegistry } from "../data-models/advancements/AdvancementRegistry.ts";

export function ScoreToModifier(score) {
  if (score <= 2) return -4;
  if (score <= 4) return -3;
  if (score <= 6) return -2;
  if (score <= 8) return -1;
  if (score <= 11) return 0;
  if (score <= 14) return 1;
  if (score <= 17) return 2;
  if (score <= 19) return 3;
  return 4;
}

export function PrepareAttributes(attributes) {
  let newAttributes = {};
  Object.keys(CONFIG.PABELLATOR.attributes).forEach((attributeKey) => {
    const attributeValue = Number(attributes[attributeKey] ?? 0);
    newAttributes[attributeKey] = {
      value: attributeValue,
      modifier: ScoreToModifier(attributeValue),
    };
  });
  return newAttributes;
}
export function PrepareSkills(skills) {
  let newSkills = {};
  Object.values(CONFIG.PABELLATOR.skills).forEach((category) => {
    Object.values(category.subcategories).forEach((subcategory) => {
      Object.keys(subcategory).forEach((skillKey) => {
        const skillValue = Number(skills[skillKey] ?? 0);
        newSkills[skillKey] = {
          value: skillValue,
          modifier: CONFIG.PABELLATOR.skillBonuses[skillValue].bonus,
        };
      });
    });
    Object.keys(category.skills).forEach((skillKey) => {
      const skillValue = Number(skills[skillKey] ?? 0);
      newSkills[skillKey] = {
        value: skillValue,
        modifier: CONFIG.PABELLATOR.skillBonuses[skillValue].bonus,
      };
    });
  });
  return newSkills;
}
export function GetBaseRollDice(advantageMode = "normal") {
  if (advantageMode === "advantage") {
    return "2d20kh1";
  }
  if (advantageMode === "disadvantage") {
    return "2d20kl1";
  }
  return "1d20";
}
export function GetAdvantageMode(event) {
  let advantageMode = "normal";
  if (event.altKey) {
    advantageMode = "advantage";
  } else if (event.ctrlKey) {
    advantageMode = "disadvantage";
  }
  return advantageMode;
}
export function mapAdvancements(items) {
  if (!items) {
    return [];
  }
  const advancementsByLevel = new Map();
  for (const item of Object.values(items)) {
    if (!item?.type) {
      continue;
    }
    const AdvancementModel = AdvancementRegistry[item.type];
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
