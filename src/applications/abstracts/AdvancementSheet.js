export class AdvancementSheet extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.api.ApplicationV2) {
  isEditing = false;
  previousIsEditing = false;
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
    actions: {
      toggleEditing: AdvancementSheet.#onToggleEditing,
    },
    position: {
      width: 600,
    },
    window: {
      resizable: true,
    }
  };
  static PARTS = {
    editToggle: { template: "systems/pabellator/templates/components/EditToggle.hbs" },
    header: { template: "systems/pabellator/templates/dialogs/advancements/AdvancementHeader.hbs" },
  }
  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    options.parts = ["editToggle", "header"];
  }
  async _prepareContext(options) {
    const editable = this.item.canUserModify(game.user, "update");
    return {
      isOwner: this.item.isOwner,
      isGM: game.user.isGM,
      editable,
      isEditing: editable ? this.isEditing : false,
      previousIsEditing: this.previousIsEditing,
      config: CONFIG.PABELLATOR,
      advancement: this.advancement,
    };
  }
  async _onRender(context, options) {
    await super._onRender(context, options);
    const toggle = this.element.querySelector(".edit-toggle");
    if (toggle) {
      toggle.dataset.editing = String(context.isEditing);
    }
  }
  async _postRender(context, options) {
    super._postRender(context, options);
    this.previousIsEditing = this.isEditing;
  }
  static async #onSubmit(event, form, formData) {
    await this.advancement.update(formData.object);
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  static async #onToggleEditing(event, target) {
    this.isEditing = !this.isEditing;
    await this.render();
  }
}

