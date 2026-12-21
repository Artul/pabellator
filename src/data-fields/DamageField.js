import { DamageData } from "../data-models/fields/DamageData.js";
const { EmbeddedDataField } = foundry.data.fields;

export class DamageField extends EmbeddedDataField {
  constructor(extraFields = {}, options = {}) {
    // Falls Zusatzfelder übergeben wurden, erstellen wir dynamisch eine erweiterte Subklasse von DamageData
    const model =
      Object.keys(extraFields).length > 0
        ? class ExtendedDamageData extends DamageData {
            static defineSchema() {
              return {
                ...super.defineSchema(),
                ...extraFields,
              };
            }
          }
        : DamageData;

    super(model, options);
  }
}
