import {AdvancementRegistry} from "./advancements/AdvancementRegistry.js";

const { HTMLField, NumberField, SchemaField, StringField, TypedObjectField, TypedSchemaField } = foundry.data.fields;

export class SpeciesDataModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new HTMLField({ initial: "" }),
      nourishment: new SchemaField({
        food: new NumberField({ initial: 0, min: 0 }),
        liquid: new NumberField({ initial: 0, min: 0 })
      }),
      equipmentSlots: new TypedObjectField(new NumberField({ initial: 0, integer: true, min: 0 })),
      movementRate: new NumberField({ initial: 6, min: 0 }),
      creatureType: new StringField({
        initial: "",
        blank: true,
        choices: () => ({
          "": "",
          ...Object.fromEntries(CONFIG.PABELLATOR.creatureTypes.map((entry) => [entry, `PABELLATOR.creatureTypes.${entry}`])),
        }),
      }),
      advancements: new TypedObjectField(new TypedSchemaField(AdvancementRegistry))
    }
  }
}
