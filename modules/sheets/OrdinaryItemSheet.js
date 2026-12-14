export class OrdinaryItemSheet extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.sheets.ItemSheetV2) {
  isEditing = false;
  previousIsEditing = false;
  isEditingDescription = false;
  static DEFAULT_OPTIONS = {
    tag: "form",
    classes: [],
    actions: {
      toggleEditing: OrdinaryItemSheet.#onToggleEditing,
      editDescription: OrdinaryItemSheet.#onEditDescription,
    },
    form: {
      submitOnChange: true,
      closeOnSubmit: false,
    },
    position: {
      width: 600
    },
    window: {
      resizable: false,
    }
  };
  static PARTS = {
    editToggle: { template: "systems/pabellator/templates/components/EditToggle.hbs" },
    itemHeader: { template: "systems/pabellator/templates/sheets/item/ItemHeader.hbs" },
    itemDescription: { template: "systems/pabellator/templates/sheets/item/ItemDescription.hbs" },
  }
  get title() {
    return this.item.name;
  }
  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    options.parts = ["editToggle", "itemHeader", "itemDescription"];
  }
  async _prepareContext(options) {
    const baseData = await super._prepareContext(options);
    return {
      isOwner: baseData.document.isOwner,
      editable: baseData.editable,
      isEditing: baseData.editable ? this.isEditing : false,
      previousIsEditing: this.previousIsEditing,
      isEditingDescription: this.isEditing ? this.isEditingDescription : false,
      item: baseData.document,
      config: CONFIG.PABELLATOR,
      isGM: baseData.user.isGM,
      enrichedDescription: await foundry.applications.ux.TextEditor.implementation.enrichHTML(baseData.document.system.description, { async: true, relativeTo: baseData.document }),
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
  _prepareSubmitData(event, form, formData) {
    if (event.type === "change" && event.target === this.element.querySelector("prose-mirror")) {
      this.isEditingDescription = false;
    }
    return super._prepareSubmitData(event, form, formData);
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  static async #onToggleEditing(event, target) {
    this.isEditing = !this.isEditing;
    await this.render();
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  static async #onEditDescription(event, target) {
    this.isEditingDescription = true;
    await this.render();
  }
}