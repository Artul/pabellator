import { DiceData } from "../data-models/fields/DiceData.js";
const { EmbeddedDataField } = foundry.data.fields;

export class DiceField extends EmbeddedDataField {
  constructor(extraFields = {}, options = {}) {
    const model =
      Object.keys(extraFields).length > 0
        ? class ExtendedDiceData extends DiceData {
            static defineSchema() {
              return {
                ...super.defineSchema(),
                ...extraFields,
              };
            }
          }
        : DiceData;

    super(model, options);
  }
}
