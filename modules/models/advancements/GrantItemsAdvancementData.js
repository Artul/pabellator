import {AdvancementData} from "./AdvancementData.js";
import {AdvancementSheet} from "../../sheets/abstracts/AdvancementSheet.js";
const { NumberField, StringField, ArrayField, SchemaField } = foundry.data.fields;

export class GrantItemsAdvancementData extends AdvancementData {
  static type = "grantItems";
  static icon = "systems/pabellator/icons/advancements/GrantItems.webp";
  static sheetClass = AdvancementSheet;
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
