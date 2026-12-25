import { GrantItemsAdvancementData } from "./GrantItemsAdvancementData";
import { ChooseItemsAdvancementSheet } from "../../applications/advancements/ChooseItemsAdvancementSheet";
const { NumberField } = foundry.data.fields;

export class ChooseItemsAdvancementData extends GrantItemsAdvancementData {
  static override type = "chooseItems";
  static override icon =
    "systems/pabellator/icons/advancements/ChooseItems.webp";
  static override sheetClass = ChooseItemsAdvancementSheet;
  static override defineSchema() {
    return {
      ...super.defineSchema(),
      selectionCount: new NumberField({
        initial: 1,
        min: 1,
        integer: true,
      }),
    };
  }
}
