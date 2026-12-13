import {AdvancementRegistry} from "./AdvancementRegistry.js";

const { NumberField, StringField } = foundry.data.fields;

export class AdvancementData extends foundry.abstract.DataModel {
  static defineSchema() {
    return {
      id: new StringField({
        required: true,
        initial: () => foundry.utils.randomID()
      }),
      type: new StringField({ initial: () => this.type, choices: () => Object.fromEntries(AdvancementRegistry.keys().map((key) => [key, `PABELLATOR.advancements.${key}`]))}),
      name: new StringField({ initial: () => game.i18n.localize(`PABELLATOR.advancements.${this.type}`) }),
      level: new NumberField({
        initial: 1,
        min: 1,
        integer: true
      })
    };
  }
  toTableHTML(item) {
    return `<div class="advancement-name">${foundry.utils.escapeHTML(item.name)}</div>`;
  }
  toObject() {
    return {
      ...super.toObject(),
      type: this.constructor.type,
    }
  }
}