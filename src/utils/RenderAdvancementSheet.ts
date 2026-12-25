import { AdvancementData } from "../data-models/advancements/AdvancementData";
import {
  AdvancementKey,
  AdvancementRegistry,
} from "../data-models/advancements/AdvancementRegistry";

export function RenderAdvancementSheet(advancement: AdvancementData) {
  const appId = `advancement-sheet-${advancement.item?.uuid}-${advancement.id}`;

  const existing = foundry.applications.instances.get(appId);
  if (existing) {
    return existing.render({ force: true });
  }

  const entry = AdvancementRegistry[advancement.type as AdvancementKey];
  const SheetClass = entry?.sheetClass;
  if (!SheetClass) {
    console.warn(
      `Kein Sheet für Advancement-Typ "${advancement.type}" registriert.`,
    );
    return;
  }

  const sheet = new SheetClass({
    id: appId,
    advancement: advancement as never,
  });

  sheet.render({ force: true });
  return sheet;
}
