import { AdvancementRegistry } from "./advancements/AdvancementRegistry.js";
import { AdvancementData } from "./advancements/AdvancementData";

const {
  HTMLField,
  NumberField,
  SchemaField,
  StringField,
  TypedObjectField,
  TypedSchemaField,
} = foundry.data.fields;

export interface ISpeciesDataModelSchema
  extends foundry.data.fields.DataSchema {
  description: foundry.data.fields.HTMLField;
  nourishment: foundry.data.fields.SchemaField<{
    food: foundry.data.fields.NumberField;
    liquid: foundry.data.fields.NumberField;
  }>;
  equipmentSlots: foundry.data.fields.TypedObjectField<foundry.data.fields.NumberField>;
  movementRate: foundry.data.fields.NumberField;
  creatureType: foundry.data.fields.NumberField;
  advancements: foundry.data.fields.TypedObjectField<
    foundry.data.fields.TypedSchemaField<typeof AdvancementRegistry>
  >;
}

export class SpeciesDataModel extends foundry.abstract.TypeDataModel<
  ISpeciesDataModelSchema,
  Item.Implementation
> {
  declare description: string;
  declare nourishment: {
    food: number;
    liquid: number;
  };
  declare equipmentSlots: Record<string, number>;
  declare movementRate: number;
  // @ts-ignore
  declare creatureType: string;
  declare advancements: {
    [x: string]: {
      type: string;
    } & AdvancementData;
  };
  static defineSchema() {
    return {
      description: new HTMLField({ initial: "" }),
      nourishment: new SchemaField({
        food: new NumberField({ initial: 0, min: 0 }),
        liquid: new NumberField({ initial: 0, min: 0 }),
      }),
      equipmentSlots: new TypedObjectField(
        new NumberField({ initial: 0, integer: true, min: 0 }),
      ),
      movementRate: new NumberField({ initial: 6, min: 0 }),
      creatureType: new StringField({
        initial: "",
        blank: true,
        choices: () => ({
          "": "",
          ...Object.fromEntries(
            CONFIG.PABELLATOR.creatureTypes.map((entry) => [
              entry,
              `PABELLATOR.creatureTypes.${entry}`,
            ]),
          ),
        }),
      }),
      advancements: new TypedObjectField(
        new TypedSchemaField(AdvancementRegistry),
      ),
    };
  }
}
