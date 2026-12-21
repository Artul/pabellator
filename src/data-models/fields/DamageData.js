import {DiceData} from "./DiceData.js";
const { StringField } = foundry.data.fields;

export class DamageData extends DiceData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      type: new StringField({
        blank: true,
        choices: () => Object.fromEntries(Object.values(CONFIG.PABELLATOR.damageTypes).map((value) => [value, `PABELLATOR.damageTypes.${value}`])),
      }),
    };
  }
}
