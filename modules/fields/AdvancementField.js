const { ArrayField, NumberField, SchemaField, StringField, DataField } = foundry.data.fields;

export class AdvancementField extends DataField {
  static models = new Map();
  static register(type, model) {
    this.models.set(type, model);
  }
  #getModel(value) {
    const Model = AdvancementField.models.get(value?.type);
    if (!Model) {
      throw new Error(`Unknown advancement type: ${value?.type}`);
    }
    return Model;
  }
  _initialize(value, model) {
    const Model = this.#getModel(value);
    return new Model(value, {
      parent: model
    });
  }
  _clean(value, options) {
    const Model = this.#getModel(value);
    const data = value instanceof foundry.abstract.DataModel ? value.toObject() : value;
    return new Model(data).toObject();
  }
  _validate(value, options) {
    const Model = this.#getModel(value);
    if (!(value instanceof Model)) {
      throw new Error(`Expected ${Model.name}, received ${value?.constructor?.name}`);
    }
    value.validate(options);
  }
  _toObject(value) {
    return value.toObject();
  }
}
export class AdvancementData extends foundry.abstract.DataModel {
  static defineSchema() {
    return {
      level: new NumberField({
        initial: 1,
        min: 1,
        integer: true
      })
    };
  }
}
export const RegisterAdvancement = (type, Base) => class extends Base {
  static {
    AdvancementField.register(type, this);
  }
};
export class GrantItemsAdvancementData extends RegisterAdvancement("grantItems", AdvancementData) {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      items: new ArrayField(
        new SchemaField({
          uuid: new StringField({ initial: "" }),
          quantity: new NumberField({
            initial: 1,
            min: 1,
            integer: true
          })
        })
      )
    };
  }
}
export class ChooseItemsAdvancementData extends RegisterAdvancement("chooseItems", GrantItemsAdvancementData) {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      chooseCount: new NumberField({
        initial: 1,
        min: 1,
        integer: true
      })
    };
  }
}
