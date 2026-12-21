import {FormulaField} from "../../data-fields/FormulaField.js";
const { NumberField } = foundry.data.fields;

export class DiceData extends foundry.abstract.DataModel {
  static defineSchema() {
    return {
      diceAmount: new NumberField({
        integer: true,
        nullable: true,
        initial: 0
      }),
      diceDenomination: new NumberField({
        integer: true,
        nullable: true,
        initial: null,
        choices: { 2: "d2",  4: "d4",  6: "d6",  8: "d8",  10: "d10",  12: "d12",  20: "d20" },
      }),
      bonus: new FormulaField()
    };
  }
  get formula() {
    const parts = [];
    if (this.diceAmount > 0 && this.diceDenomination > 0) {
      parts.push(`${this.diceAmount}d${this.diceDenomination}`);
    }
    if (this.bonus) {
      parts.push(this.bonus);
    }
    return parts.join(" + ") || "0";
  }
  toRoll(rollData = null) {
    const data = rollData ?? this.parent?.actor?.getRollData() ?? this.parent?.getRollData() ?? {};
    return new Roll(this.formula, data);
  }
}
