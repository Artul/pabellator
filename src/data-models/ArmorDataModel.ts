import {
  EquipmentDataModel,
  IEquipmentDataModelSchema,
} from "./abstracts/EquipmentDataModel";
import { FormulaField } from "../data-fields/FormulaField.js";

export interface IArmorDataModelSchema extends IEquipmentDataModelSchema {
  bonus: FormulaField;
}

export class ArmorDataModel extends EquipmentDataModel<IArmorDataModelSchema> {
  declare bonus: string;
  static override defineSchema() {
    return {
      ...super.defineSchema(),
      bonus: new FormulaField({ allowRolls: false }),
    };
  }
}
