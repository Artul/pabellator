import { FormulaField } from "./FormulaField.js";
const { EmbeddedDataField, NumberField, StringField } = foundry.data.fields;

export class DamageData extends foundry.abstract.DataModel {
  static defineSchema() {
    return {
      diceAmount: new NumberField({ integer: true, initial: 0 }),
      diceDenomination: new NumberField({ integer: true, blank: true, initial: 4, choices: { 2: "d2", 4: "d4", 6: "d6", 8: "d8", 10: "d10", 12: "d12", 20: "d20" } }),
      bonus: new FormulaField(),
      type: new StringField({
        blank: true,
        choices: () => Object.fromEntries(Object.values(CONFIG.PABELLATOR.damageTypes).map((value) => [value, `PABELLATOR.damageTypes.${value}`])),
      }),
    };
  }

  get formula() {
    const parts = [];
    if (this.diceAmount > 0 && this.diceDenomination > 0) {
      parts.push(`${this.diceAmount}d${this.diceDenomination}`);
    }
    if (this.bonus) {
      // Optional: Falls du Variablen ohne '@' erlaubst (z. B. "skills.ranged"),
      // wandelt dieses Regex Pfade mit Punkt automatisch in "@skills.ranged" um:
      const normalizedBonus = this.bonus.replace(/(?<![@\w.])([a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)+)/g, "@$1");
      parts.push(normalizedBonus);
    }
    return parts.join(" + ") || "0";
  }

  toRoll(rollData = null) {
    const data = rollData ?? this.parent?.actor?.getRollData() ?? this.parent?.getRollData() ?? {};
    return new Roll(this.formula, rollData);
  }
}

export class DamageField extends EmbeddedDataField {
  constructor(extraFields = {}, options = {}) {
    // Falls Zusatzfelder übergeben wurden, erstellen wir dynamisch eine erweiterte Subklasse von DamageData
    const model = Object.keys(extraFields).length > 0 ? class ExtendedDamageData extends DamageData {
        static defineSchema() {
          return {
            ...super.defineSchema(),
            ...extraFields
          };
        }
      } : DamageData;

    super(model, options);
  }
}
