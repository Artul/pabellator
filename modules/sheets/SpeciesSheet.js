export class SpeciesSheet extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.sheets.ItemSheetV2) {
  isEditing = false;
  previousIsEditing = false;
  isEditingDescription = false;
  static DEFAULT_OPTIONS = {
    tag: "form",
    classes: [],
    actions: {
      toggleEditing: SpeciesSheet.#onToggleEditing,
      editDescription: SpeciesSheet.#onEditDescription,
    },
    form: {
      submitOnChange: true,
      closeOnSubmit: false,
    },
    position: {
      width: 600,
    },
    window: {
      resizable: false,
    }
  };
  static TABS = {
    primary: {
      tabs: [
        { id: "description", icon: "fa-solid fa-user", label: "PABELLATOR.sheets.species.tabs.description" },
        { id: "detail", icon: "fa-solid fa-backpack", label: "PABELLATOR.sheets.species.tabs.detail" },
        { id: "advancement", icon: "fa-solid fa-book-open", label: "PABELLATOR.sheets.species.tabs.advancement" },
      ],
      initial: "description",
    }
  }
  static PARTS = {
    editToggle: { template: "systems/pabellator/templates/sheets/EditToggle.hbs" },
    speciesHeader: { template: "systems/pabellator/templates/sheets/species/SpeciesHeader.hbs" },
    speciesSheet: {
      template: "systems/pabellator/templates/sheets/species/SpeciesSheet.hbs",
      scrollable: [".species-details"],
    },
  }
  get title() {
    return this.item.name;
  }
  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    options.parts = ["editToggle", "speciesHeader", "speciesSheet"];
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
      tabs: this._prepareTabs("primary"),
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
