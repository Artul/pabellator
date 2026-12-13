import {GrantItemsAdvancementData} from "./GrantItemsAdvancementData.js";
import {RegisterAdvancement} from "./AdvancementRegistry.js";
const { NumberField } = foundry.data.fields;

export class ChooseItemsAdvancementData extends RegisterAdvancement("chooseItems", "systems/pabellator/icons/advancements/ChooseItems.webp", GrantItemsAdvancementData) {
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
