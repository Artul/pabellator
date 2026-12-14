export class AdvancementSheet extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.api.ApplicationV2) {
  constructor(options = {}) {
    super(options);
    this.advancement = options.advancement;
  }

  get item() {
    return this.advancement.item;
  }

  // Fenstertitel aktualisiert sich bei Umbenennung im Spezies-Sheet automatisch!
  get title() {
    return `${this.item?.name}: ${this.advancement.name}`;
  }

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: AdvancementSheet.#onSubmit,
      submitOnChange: true,
      closeOnSubmit: false
    },
    window: { resizable: true }
  };

  static async #onSubmit(event, form, formData) {
    await this.advancement.update(formData.object);
  }
}

