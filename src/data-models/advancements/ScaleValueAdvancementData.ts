import { AdvancementData } from "./AdvancementData";
import { DiceField } from "../../data-fields/DiceField";
import { ScaleValueAdvancementSheet } from "../../applications/advancements/ScaleValueAdvancementSheet";
const { TypedObjectField } = foundry.data.fields;

export class ScaleValueAdvancementData extends AdvancementData {
  declare scaling: { [x: string]: DiceField };
  static override type = "scaleValue";
  static override icon =
    "systems/pabellator/icons/advancements/ScaleValue.webp";
  static override sheetClass = ScaleValueAdvancementSheet;
  static override defineSchema() {
    return {
      ...super.defineSchema(),
      scaling: new TypedObjectField(new DiceField()),
    };
  }
  public override toTableEntries() {
    const levels = Object.keys(this.scaling);
    if (levels.length === 0) {
      return super.toTableEntries();
    }
    return levels.map((level) => ({
      level: Number(level),
      id: this.id,
      icon: this.constructor.icon,
      name: this.name,
      content: this._toTableHTML(),
    }));
  }
}
