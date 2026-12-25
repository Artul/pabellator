import { DiceData } from "../data-models/fields/DiceData";

export class DiceField extends foundry.data.fields.EmbeddedDataField<
  typeof DiceData
> {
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

    super(model, {
      gmOnly: false,
      hint: "",
      initial: undefined,
      label: "",
      nullable: false,
      persisted: true,
      placeholder: "",
      readonly: false,
      required: true,
      validationError: "is not a valid value",
      ...options,
    });
  }
}
