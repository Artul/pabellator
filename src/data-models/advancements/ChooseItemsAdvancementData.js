import {GrantItemsAdvancementData} from "./GrantItemsAdvancementData.js";
import {ChooseItemsAdvancementSheet} from "../../applications/advancements/ChooseItemsAdvancementSheet.js";
const { NumberField } = foundry.data.fields;

export class ChooseItemsAdvancementData extends GrantItemsAdvancementData {
  static type = "chooseItems";
  static icon = "systems/pabellator/icons/advancements/ChooseItems.webp";
  static sheetClass = ChooseItemsAdvancementSheet;
  static defineSchema() {
    return {
      ...super.defineSchema(),
      selectionCount: new NumberField({
        initial: 1,
        min: 1,
        integer: true
      })
    };
  }
}
