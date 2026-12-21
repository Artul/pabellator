import {AdvancementData} from "./AdvancementData.js";
import {DiceField} from "../../data-fields/DiceField.js";
import {ScaleValueAdvancementSheet} from "../../applications/advancements/ScaleValueAdvancementSheet.js";
const { TypedObjectField } = foundry.data.fields;

export class ScaleValueAdvancementData extends AdvancementData {
  static type = "scaleValue";
  static icon = "systems/pabellator/icons/advancements/ScaleValue.webp";
  static sheetClass = ScaleValueAdvancementSheet;
  static defineSchema() {
    return {
      ...super.defineSchema(),
      scaling: new TypedObjectField(new DiceField()),
    };
  }
  toTableEntries() {
    const levels = Object.keys(this.scaling);
    if (levels.length === 0) {
      return super.toTableEntries();
    }
    return levels.map((level) => ({
      level: Number(level),
      id: this.id,
      icon: this.constructor.icon,
      name: this.name,
      content: this._toTableHTML()
    }));
  }
}
