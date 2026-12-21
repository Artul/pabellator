import {AdvancementData} from "./AdvancementData.js";
import {GrantItemsAdvancementSheet} from "../../applications/advancements/GrantItemsAdvancementSheet.js";
const { NumberField, StringField, TypedObjectField, SchemaField } = foundry.data.fields;

export class GrantItemsAdvancementData extends AdvancementData {
  static type = "grantItems";
  static icon = "systems/pabellator/icons/advancements/GrantItems.webp";
  static sheetClass = GrantItemsAdvancementSheet;
  static defineSchema() {
    return {
      ...super.defineSchema(),
      items: new TypedObjectField(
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
