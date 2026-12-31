import { ScoreToModifier } from "./ScoreToModifier";
import { IValueAndModifierData } from "../types/IValueAndModifierData";

export function PrepareAttributes(
  attributes: Record<string, number | null>,
): Record<string, IValueAndModifierData> {
  let newAttributes: Record<string, IValueAndModifierData> = {};
  Object.keys(pabellator.config.attributes).forEach((attributeKey) => {
    const attributeValue = Number(attributes[attributeKey] ?? 0);
    newAttributes[attributeKey] = {
      value: attributeValue,
      modifier: ScoreToModifier(attributeValue),
    };
  });
  return newAttributes;
}
