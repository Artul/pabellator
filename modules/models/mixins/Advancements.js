import {AdvancementField} from "../../fields/AdvancementField.js";

const { ArrayField } = foundry.data.fields;

export const Advancements = (Base) => class extends Base {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      advancements: new ArrayField(new AdvancementField())
    };
  }
};