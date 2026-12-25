interface IFormulaFieldOptions extends foundry.data.fields.StringField.Options {
  allowRolls: boolean;
}

export class FormulaField extends foundry.data.fields.StringField<
  IFormulaFieldOptions,
  string,
  string
> {
  constructor(options = {}) {
    super({
      required: false,
      blank: true,
      initial: "",
      trim: true,
      allowRolls: true,
      ...options,
    });
  }
  static get _defaults() {
    return foundry.utils.mergeObject(super._defaults, {
      allowRolls: true,
    });
  }
  _validateType(value: string): void {
    super._validateType(value);
    if (!value) {
      return;
    }
    if (!Roll.validate(value)) {
      throw new foundry.data.validation.DataModelValidationError(
        `Invalid Roll-formula: "${value}"`,
      );
    }
    if (!this.options.allowRolls) {
      const roll = new Roll(value);
      if (!roll.isDeterministic) {
        throw new foundry.data.validation.DataModelValidationError(
          `Rolls are not allowed in this field: "${value}"`,
        );
      }
    }
  }
}
