import { DamageData } from "../data-models/fields/DamageData";

export class DamageField extends foundry.data.fields.EmbeddedDataField<
  typeof DamageData
> {
  constructor(extraFields = {}, options = {}) {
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
