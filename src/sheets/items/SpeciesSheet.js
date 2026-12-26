import { MapAdvancements } from "../../utils/MapAdvancements.ts";
import { AdvancementRegistry } from "../../data-models/advancements/AdvancementRegistry.ts";
import { RenderAdvancementSheet } from "../../utils/RenderAdvancementSheet.ts";

export class SpeciesSheet extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.sheets.ItemSheetV2,
) {
  isEditing = false;
  previousIsEditing = false;
  isEditingDescription = false;
  static DEFAULT_OPTIONS = {
    tag: "form",
    classes: [],
    actions: {
      toggleEditing: SpeciesSheet.#onToggleEditing,
      editDescription: SpeciesSheet.#onEditDescription,
      addAdvancement: SpeciesSheet.#onAddAdvancement,
      viewAdvancement: SpeciesSheet.#onViewAdvancement,
      removeAdvancement: SpeciesSheet.#onRemoveAdvancement,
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
    },
  };
  static TABS = {
    primary: {
      tabs: [
        {
          id: "description",
          icon: "fa-solid fa-file-lines",
          label: "PABELLATOR.sheets.species.tabs.description",
        },
        {
          id: "detail",
          icon: "fa-solid fa-sliders",
          label: "PABELLATOR.sheets.species.tabs.detail",
        },
        {
          id: "advancement",
          icon: "fa-solid fa-stairs",
          label: "PABELLATOR.sheets.species.tabs.advancement",
        },
      ],
      initial: "description",
    },
  };
  static PARTS = {
    editToggle: {
      template: "systems/pabellator/templates/components/EditToggle.hbs",
    },
    speciesHeader: {
      template: "systems/pabellator/templates/sheets/species/SpeciesHeader.hbs",
    },
    speciesSheet: {
      template: "systems/pabellator/templates/sheets/species/SpeciesSheet.hbs",
      scrollable: [".species-details"],
    },
  };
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
      enrichedDescription:
        await foundry.applications.ux.TextEditor.implementation.enrichHTML(
          baseData.document.system.description,
          { async: true, relativeTo: baseData.document },
        ),
      advancements: MapAdvancements(baseData.document.system.advancements),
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
    if (
      event.type === "change" &&
      event.target === this.element.querySelector("prose-mirror")
    ) {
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
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  static async #onAddAdvancement(event, target) {
    const options = Object.keys(AdvancementRegistry)
      .map(
        (Type) => `
            <option value="${Type}">
                ${game.i18n.localize(`PABELLATOR.advancements.${Type}`)}
            </option>
        `,
      )
      .join("");

    const content = `
        <div class="form-group">
            <label>${game.i18n.localize("PABELLATOR.dialogs.add-advancement-dialog.select-type")}</label>
            <select name="advancementType">
                ${options}
            </select>
        </div>
    `;

    const type = await foundry.applications.api.DialogV2.prompt({
      window: {
        title: game.i18n.localize(
          "PABELLATOR.dialogs.add-advancement-dialog.title",
        ),
      },
      content,
      ok: {
        label: game.i18n.localize("PABELLATOR.common.confirm"),
        callback: (event, button, dialog) => {
          return dialog.element.querySelector('[name="advancementType"]').value;
        },
      },
      rejectClose: false,
    });

    if (!type) return;
    // Erstellen des ausgewählten Advancements.
    const AdvancementModel = AdvancementRegistry[type];
    if (!AdvancementModel) return;
    const advancement = new AdvancementModel();
    await this.item.update({
      [`system.advancements.${advancement.id}`]: advancement.toObject(),
    });

    RenderAdvancementSheet(advancement);
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  static async #onViewAdvancement(event, target) {
    const advancement =
      this.item.system.advancements[target.dataset.advancementId];
    if (!advancement) {
      return;
    }
    RenderAdvancementSheet(advancement);
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  static async #onRemoveAdvancement(event, target) {
    const advancement =
      this.item.system.advancements[target.dataset.advancementId];
    if (!advancement) {
      return;
    }
    // Todo: localize
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window: { title: `Entfernen: ${advancement.name}` },
      content: `<p>Möchtest du <strong>${advancement.name}</strong> wirklich löschen?</p>`,
      rejectClose: false,
    });
    if (!confirmed) {
      return;
    }
    advancement.delete();
  }
}
