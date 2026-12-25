const { HTMLField, NumberField, SchemaField, StringField } =
  foundry.data.fields;

export interface IItemDataModelSchema extends foundry.data.fields.DataSchema {
  description: foundry.data.fields.HTMLField;
  price: foundry.data.fields.SchemaField<{
    value: foundry.data.fields.NumberField;
    currency: foundry.data.fields.StringField;
  }>;
  weight: foundry.data.fields.NumberField;
  quantity: foundry.data.fields.NumberField;
}

export abstract class ItemDataModel<
  Schema extends IItemDataModelSchema = IItemDataModelSchema,
> extends foundry.abstract.TypeDataModel<Schema, Item.Implementation> {
  declare description: string;
  declare price: {
    value: number;
    currency: string;
  };
  declare weight: number;
  declare quantity: number;
  static override defineSchema() {
    return {
      description: new HTMLField({ initial: "" }),
      price: new SchemaField({
        value: new NumberField({ initial: 0 }),
        currency: new StringField({
          initial: () => Object.keys(CONFIG.PABELLATOR.currencies)[0] ?? null,
        }),
      }),
      weight: new NumberField({ initial: 0 }),
      quantity: new NumberField({ integer: true, min: 0, initial: 1 }),
    };
  }
}
