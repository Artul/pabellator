import {
  AdvancementSheet,
  IAdvancementRenderOptions,
  IAdvancementSheetConfiguration,
  IAdvancementSheetContext,
} from "../abstracts/AdvancementSheet";
import { DeepPartial } from "fvtt-types/utils";
import { GrantItemsAdvancementData } from "../../data-models/advancements/GrantItemsAdvancementData";
import HandlebarsApplicationMixin = foundry.applications.api.HandlebarsApplicationMixin;

interface IGrantItemsAdvancementSheetContext extends IAdvancementSheetContext {
  items: Array<{
    id: string;
    uuid: string;
    name: string;
    icon: string;
    quantity: number;
  }>;
}

export class GrantItemsAdvancementSheet<
  TAdvancement extends GrantItemsAdvancementData = GrantItemsAdvancementData,
  TContext extends IGrantItemsAdvancementSheetContext =
    IGrantItemsAdvancementSheetContext,
  TConfig extends IAdvancementSheetConfiguration & {
    advancement: TAdvancement;
  } = IAdvancementSheetConfiguration & { advancement: TAdvancement },
  TRenderOptions extends IAdvancementRenderOptions = IAdvancementRenderOptions,
> extends AdvancementSheet<TAdvancement, TContext, TConfig, TRenderOptions> {
  static override DEFAULT_OPTIONS: DeepPartial<IAdvancementSheetConfiguration> =
    {
      ...super.DEFAULT_OPTIONS,
      actions: {
        ...super.DEFAULT_OPTIONS.actions,
        addItem: GrantItemsAdvancementSheet.onAddItem,
        viewItem: GrantItemsAdvancementSheet.onViewItem,
        removeItem: GrantItemsAdvancementSheet.onRemoveItem,
      },
    };
  static override PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  > = {
    ...super.PARTS,
    items: {
      template:
        "systems/pabellator/templates/dialogs/advancements/grant-items/GrantItemsTable.hbs",
    },
  };
  protected override _configureRenderOptions(
    options: DeepPartial<IAdvancementRenderOptions>,
  ) {
    super._configureRenderOptions(options);
    options.parts = ["editToggle", "header", "items"];
  }
  protected override async _prepareContext(
    options: DeepPartial<TRenderOptions>,
  ): Promise<TContext> {
    const baseData = await super._prepareContext(options);
    return {
      ...baseData,
      items: await this.prepareItems(),
    };
  }
  private async prepareItems() {
    const promises = Object.entries(this.advancement.items ?? {}).map(
      async ([id, data]) => {
        const item = await fromUuid(data.uuid);
        if (!(item instanceof Item)) {
          return null;
        }
        return {
          id,
          uuid: data.uuid,
          name:
            item?.name ?? game.i18n?.localize("PABELLATOR.unknown-item") ?? "",
          icon: item?.img ?? "",
          quantity: data.quantity,
        };
      },
    );
    return (await Promise.all(promises)).filter((entry) => entry);
  }
  private static async onAddItem(
    this: GrantItemsAdvancementSheet,
    event: PointerEvent,
    target: HTMLElement,
  ) {
    const dialog = new foundry.applications.api.DialogV2({
      window: {
        title: "Item hinzufügen",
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
            const uuid = dialog.element
              .querySelector<HTMLInputElement>('[name="uuid"]')
              ?.value.trim();
            if (!uuid) return;
            const item = await fromUuid(uuid);
            if (!(item instanceof Item)) {
              // Todo: localize
              ui.notifications?.warn(
                "Unter dieser UUID wurde kein Item gefunden.",
              );
              return;
            }
            await this.addItem(uuid);
          },
        },
        {
          action: "cancel",
          label: "Abbrechen",
        },
      ],
    });
    await dialog.render({ force: true });
  }
  private async addItem(uuid: string) {
    const item = {
      uuid: uuid,
      quantity: 1,
    };
    const id = foundry.utils.randomID();
    await this.advancement.update({
      [`items.${id}`]: item,
    });
  }
  private static async onViewItem(
    this: GrantItemsAdvancementSheet,
    event: PointerEvent,
    target: HTMLElement,
  ) {
    const uuid = target.dataset.itemUuid;
    const item = await fromUuid(uuid);

    if (!(item instanceof Item)) {
      // Todo: localize
      ui.notifications?.warn(
        "Das referenzierte Item konnte nicht gefunden werden.",
      );
      return;
    }

    item.sheet?.render(true);
  }
  private static async onRemoveItem(
    this: GrantItemsAdvancementSheet,
    event: PointerEvent,
    target: HTMLElement,
  ) {
    const itemId = target.dataset.itemId;
    if (!itemId) {
      return;
    }
    const item = await fromUuid(this.advancement.items[itemId]?.uuid);
    if (!item) {
      return;
    }
    // Todo: localize
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window: { title: `Entfernen: ${item.name}` },
      content: `<p>Möchtest du <strong>${item.name}</strong> wirklich löschen?</p>`,
      rejectClose: false,
    });
    if (!confirmed) {
      return;
    }
    await this.advancement.update({
      [`items.-=${itemId}`]: null,
    });
  }
}
