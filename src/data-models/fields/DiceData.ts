import { FormulaField } from "../../data-fields/FormulaField.js";
import { AnyObject } from "fvtt-types/utils";
import { PaBellatorItem } from "../../documents/PaBellatorItem";
const { NumberField } = foundry.data.fields;

interface IDiceDataSchema extends foundry.data.fields.DataSchema {
  diceAmount: foundry.data.fields.NumberField;
  diceDenomination: foundry.data.fields.NumberField;
  bonus: foundry.data.fields.StringField;
}

export class DiceData extends foundry.abstract.DataModel<
  IDiceDataSchema,
  PaBellatorItem
> {
  static defineSchema() {
    return {
      diceAmount: new NumberField({
        integer: true,
        nullable: true,
        initial: 0,
      }),
      diceDenomination: new NumberField({
        integer: true,
        nullable: true,
        initial: null,
        choices: {
          2: "d2",
          4: "d4",
          6: "d6",
          8: "d8",
          10: "d10",
          12: "d12",
          20: "d20",
        },
      }),
      bonus: new FormulaField(),
    };
  }
  get formula() {
    const parts = [];
    if (this.diceAmount ?? (0 > 0 && this.diceDenomination) ?? 0 > 0) {
      parts.push(`${this.diceAmount}d${this.diceDenomination}`);
    }
    if (this.bonus) {
      parts.push(this.bonus);
    }
    return parts.join(" + ") || "0";
  }
  toRoll(rollData: AnyObject | null = null) {
    const data =
      rollData ??
      // @ts-ignore
      this.parent?.actor?.getRollData() ??
      // @ts-ignore
      this.parent?.getRollData() ??
      {};
    return new Roll(this.formula, data);
  }
}
