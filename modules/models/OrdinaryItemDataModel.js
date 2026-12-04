import {ItemDataModel} from "./abstracts/ItemDataModel.js";

export class OrdinaryItemDataModel extends ItemDataModel {
    static defineSchema() {
        return {
            ...super.defineSchema(),
        }
    }
}
