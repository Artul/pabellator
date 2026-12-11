import {ItemDataModel} from "./abstracts/ItemDataModel.js";
const { StringField, NumberField } = foundry.data.fields;

export class NourishmentItemDataModel extends ItemDataModel {
  static defineShema() {
    return {
      ...super.defineShema(),
      type: new StringField({ initial: "food", choice: { food: "PABELLATOR.", liquid: "PABELLATOR." } }),
      foodValue: new NumberField(),
      waterValue: new NumberField(),
      containerVolume: new NumberField(),
    }
  }
}
