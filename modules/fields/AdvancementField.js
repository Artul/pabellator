import {AdvancementRegistry} from "../models/advancements/AdvancementRegistry.js";

export class AdvancementField extends foundry.data.fields.DataField {
  #getModel(value) {
    const Model = AdvancementRegistry.get(value?.type);
    if (!Model) {
      throw new Error(`Unknown advancement type: ${value?.type}`);
    }
    return Model;
  }
  initialize(value, model) {
    const Model = this.#getModel(value);
    return new Model(value, {parent: model});
  }
  clean(value, options) {
    const Model = this.#getModel(value);
    const data = value instanceof foundry.abstract.DataModel ? value.toObject() : value;
    return {
      ...new Model(data).toObject(),
      type: Model.type,
    };
  }
  validate(value, options) {
    const Model = this.#getModel(value);
    const data = value instanceof Model ? value.toObject() : foundry.utils.deepClone(value);
    delete data.type;
    const instance = value instanceof Model ? value : new Model(data);

    instance.validate(options);
  }
  toObject(value) {
    return {
      ...value.toObject(),
      type: value.constructor.type,
      icon: value.constructor.icon,
    };
  }
}
