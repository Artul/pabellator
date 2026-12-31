import { IValueAndModifierData } from "../types/IValueAndModifierData";

export function PrepareSkills(skills: Record<string, number | null>) {
  let newSkills: Record<string, IValueAndModifierData> = {};
  Object.values(pabellator.config.skills).forEach((category) => {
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
