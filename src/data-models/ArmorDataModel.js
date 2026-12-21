import { EquipmentDataModel } from "./abstracts/EquipmentDataModel.js";
import { FormulaField } from "../data-fields/FormulaField.js";

export class ArmorDataModel extends EquipmentDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      bonus: new FormulaField({ allowRolls: false }),
    };
  }
}
