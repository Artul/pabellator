import { EquipmentDataModel } from "./abstracts/EquipmentDataModel.js";
import { FormulaField } from "../fields/FormulaField.js";

export class ArmorDataModel extends EquipmentDataModel {
    static defineSchema() {
        return {
            ...super.defineSchema(),
            bonus: new FormulaField({ allowRolls: false }),
        }
    }
}
