import {GrantItemsAdvancementData} from "./GrantItemsAdvancementData.js";
import {AdvancementSheet} from "../../sheets/abstracts/AdvancementSheet.js";
const { NumberField } = foundry.data.fields;

export class ChooseItemsAdvancementData extends GrantItemsAdvancementData {
  static type = "chooseItems";
  static icon = "systems/pabellator/icons/advancements/ChooseItems.webp";
  static sheetClass = AdvancementSheet;
  static defineSchema() {
    return {
      ...super.defineSchema(),
      chooseCount: new NumberField({
        initial: 1,
        min: 1,
        integer: true
      })
    };
  }
}
