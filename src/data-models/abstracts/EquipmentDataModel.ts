import { IItemDataModelSchema, ItemDataModel } from "./ItemDataModel";
const { SchemaField, StringField, NumberField, BooleanField } =
  foundry.data.fields;

export interface IEquipmentDataModelSchema extends IItemDataModelSchema {
  equipped: foundry.data.fields.BooleanField;
  equipmentSlots: foundry.data.fields.SchemaField<{
    type: foundry.data.fields.StringField;
    size: foundry.data.fields.NumberField;
  }>;
}
export abstract class EquipmentDataModel<
  Schema extends IEquipmentDataModelSchema = IEquipmentDataModelSchema,
> extends ItemDataModel<Schema> {
  declare equipped: boolean;
  declare equipmentSlots: {
    type: string;
    size: number;
  };
  static override defineSchema() {
    return {
      ...super.defineSchema(),
      equipped: new BooleanField({ initial: false }),
      equipmentSlots: new SchemaField({
        type: new StringField({
          initial: "",
          blank: true,
          choices: () =>
            Object.fromEntries(
              pabellator.config.equipmentSlotTypes.map((entry) => [
                entry,
                `PABELLATOR.equipmentSlots.${entry}`,
              ]),
            ),
        }),
        size: new NumberField({ initial: 0 }),
      }),
    };
  }
}
