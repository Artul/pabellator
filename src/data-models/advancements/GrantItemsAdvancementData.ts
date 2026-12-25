import { AdvancementData } from "./AdvancementData";
import { GrantItemsAdvancementSheet } from "../../applications/advancements/GrantItemsAdvancementSheet";
const { NumberField, StringField, TypedObjectField, SchemaField } =
  foundry.data.fields;

export class GrantItemsAdvancementData extends AdvancementData {
  static override type = "grantItems";
  static override icon =
    "systems/pabellator/icons/advancements/GrantItems.webp";
  declare items: {
    [x: string]: { uuid: string; quantity: number };
  };
  static override defineSchema() {
    return {
      ...super.defineSchema(),
      items: new TypedObjectField(
        new SchemaField({
          uuid: new StringField({ initial: "" }),
          quantity: new NumberField({
            initial: 1,
            min: 1,
            integer: true,
          }),
        }),
      ),
    };
  }
}
