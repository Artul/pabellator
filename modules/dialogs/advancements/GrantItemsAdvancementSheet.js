import {AdvancementSheet} from "../abstracts/AdvancementSheet.js";

export class GrantItemsAdvancementSheet extends AdvancementSheet {
  static DEFAULT_OPTIONS = {
    ...super.DEFAULT_OPTIONS,
    actions: {
      ...super.DEFAULT_OPTIONS.actions,
      addItem: GrantItemsAdvancementSheet.#onAddItem,
      viewItem: GrantItemsAdvancementSheet.#onViewItem,
      removeItem: GrantItemsAdvancementSheet.#onRemoveItem,
    }
  }
  static PARTS = {
    ...super.PARTS,
    items: { template: "systems/pabellator/templates/dialogs/advancements/grant-items/GrantItemsTable.hbs" },
  }
  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    options.parts = ["editToggle", "header", "items"];
  }
  async _prepareContext(options) {
    const baseData = await super._prepareContext(options);
    return {
      ...baseData,
      items: await this.#prepareItems(),
    };
  }
  async #prepareItems() {
    const promises = Object.entries(this.advancement.items ?? {}).map(async ([id, data]) => {
      const item = await fromUuid(data.uuid);
      return {
        id,
        uuid: data.uuid,
        name: item?.name ?? game.i18n.localize("PABELLATOR.unknown-item"),
        icon: item?.img ?? "",
        quantity: data.quantity,
      }
    });
    return Promise.all(promises);
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  static async #onAddItem(event, target) {
    const dialog = new foundry.applications.api.DialogV2({
      window: {
        title: "Item hinzufügen"
      },
      content: `
            <div class="form-group">
                <label>Item UUID</label>
                <input type="text" name="uuid" placeholder="Item.UUID" autofocus>
            </div>
        `,
      buttons: [
        {
          action: "confirm",
          label: "Hinzufügen",
          default: true,
          callback: async (event, button, dialog) => {
            const uuid = dialog.element.querySelector('[name="uuid"]').value.trim();
            if (!uuid) return;
            const item = await fromUuid(uuid);
            if (!(item instanceof Item)) {
              ui.notifications.warn("Unter dieser UUID wurde kein Item gefunden.");
              return;
            }
            await this.#addItem(uuid);
          }
        },
        {
          action: "cancel",
          label: "Abbrechen"
        }
      ]
    });
    await dialog.render({ force: true });
  }
  async #addItem(uuid) {
    const item = {
      uuid: uuid,
      quantity: 1
    };
    const id = foundry.utils.randomID();
    await this.advancement.update({
      [`items.${id}`]: item,
    });
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  static async #onViewItem(event, target) {
    const uuid = target.dataset.itemUuid;
    const item = await fromUuid(uuid);

    if (!(item instanceof Item)) {
      // Todo: localize
      ui.notifications.warn("Das referenzierte Item konnte nicht gefunden werden.");
      return;
    }

    item.sheet.render(true);
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  static async #onRemoveItem(event, target) {
    const itemId = target.dataset.itemId;
    const item = await fromUuid(this.advancement.items[itemId]?.uuid);
    // Todo: localize
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window: { title: `Entfernen: ${item.name}` },
      content: `<p>Möchtest du <strong>${item.name}</strong> wirklich löschen?</p>`,
      rejectClose: false
    });
    if (!confirmed) {
      return;
    }
    await this.advancement.update({
      [`items.-=${itemId}`]: null,
    });
  }
}