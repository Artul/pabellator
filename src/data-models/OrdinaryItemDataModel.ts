import { ItemDataModel } from "./abstracts/ItemDataModel";

export class OrdinaryItemDataModel extends ItemDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
    };
  }
}
