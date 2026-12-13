import {AdvancementData} from "./AdvancementData.js";
import {RegisterAdvancement} from "./AdvancementRegistry.js";
const { NumberField, StringField, ArrayField, SchemaField } = foundry.data.fields;

export class GrantItemsAdvancementData extends RegisterAdvancement("grantItems", "systems/pabellator/icons/advancements/GrantItems.webp", AdvancementData) {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      items: new ArrayField(
        new SchemaField({
          uuid: new StringField({ initial: "" }),
          quantity: new NumberField({
            initial: 1,
            min: 1,
            integer: true
          })
        })
      )
    };
  }
}
