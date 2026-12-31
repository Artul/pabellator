import ItemSheetV2 = foundry.applications.sheets.ItemSheetV2;
import ApplicationV2 = foundry.applications.api.ApplicationV2;
import HandlebarsApplicationMixin = foundry.applications.api.HandlebarsApplicationMixin;
import {
  IAdvancementGroup,
  MapAdvancements,
} from "../../utils/MapAdvancements";
import { AdvancementRegistry } from "../../data-models/advancements/AdvancementRegistry";
import { RenderAdvancementSheet } from "../../utils/RenderAdvancementSheet";
import {
  EditableMixin,
  IEditableMixinContext,
} from "../../mixins/EditableMixin";
import {
  HTMLFieldsMixin,
  IHTMLFieldsContext,
} from "../../mixins/HTMLFieldsMixin";
import { PaBellatorItem } from "../../documents/PaBellatorItem";
import { DeepPartial } from "fvtt-types/utils";

const htmlFieldsConfig = {
  description: "document.system.description",
} as const;

export interface ISpeciesSheetContext
  extends
    ItemSheetV2.RenderContext,
    IEditableMixinContext,
    IHTMLFieldsContext<typeof htmlFieldsConfig> {
  user: User.Implementation;
  isOwner: boolean;
  item: PaBellatorItem;
  config: typeof pabellator.config;
  isGM: boolean;
  tabs: Record<string, ApplicationV2.Tab>;
  advancements: Array<IAdvancementGroup>;
}
export interface ISpeciesSheetConfiguration extends ItemSheetV2.Configuration {}
export interface ISpeciesSheetRenderOptions
  extends ItemSheetV2.RenderOptions, HandlebarsApplicationMixin.RenderOptions {}

export class SpeciesSheet<
  TContext extends ISpeciesSheetContext = ISpeciesSheetContext,
  TConfig extends ISpeciesSheetConfiguration = ISpeciesSheetConfiguration,
  TRenderOptions extends ISpeciesSheetRenderOptions =
    ISpeciesSheetRenderOptions,
> extends HTMLFieldsMixin(
  EditableMixin(HandlebarsApplicationMixin(ItemSheetV2)),
  htmlFieldsConfig,
)<TContext, TConfig, TRenderOptions> {
  static DEFAULT_OPTIONS = {
    tag: "form",
    classes: [],
    actions: {
      addAdvancement: SpeciesSheet.onAddAdvancement,
      viewAdvancement: SpeciesSheet.onViewAdvancement,
      removeAdvancement: SpeciesSheet.onRemoveAdvancement,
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
  _configureRenderOptions(options: DeepPartial<TRenderOptions>) {
    super._configureRenderOptions(options);
    (options as DeepPartial<ISpeciesSheetRenderOptions>).parts = [
      "editToggle",
      "speciesHeader",
      "speciesSheet",
    ];
  }
  async _prepareContext(
    options: DeepPartial<TRenderOptions> & { isFirstRender: boolean },
  ) {
    const baseData = await super._prepareContext(options);
    return {
      ...baseData,
      isOwner: baseData.document.isOwner,
      editable: baseData.editable,
      item: baseData.document,
      config: CONFIG.PABELLATOR,
      isGM: baseData.user.isGM,
      tabs: this._prepareTabs("primary"),
      advancements: MapAdvancements(baseData.document.system.advancements),
    };
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  private static async onAddAdvancement(
    this: SpeciesSheet,
    event: PointerEvent,
    target: HTMLElement,
  ) {
    const options = Object.keys(AdvancementRegistry)
      .map(
        (Type) => `
            <option value="${Type}">
                ${game.i18n?.localize(`PABELLATOR.advancements.${Type}`)}
            </option>
        `,
      )
      .join("");

    const content = `
        <div class="form-group">
            <label>${game.i18n?.localize("PABELLATOR.dialogs.add-advancement-dialog.select-type")}</label>
            <select name="advancementType">
                ${options}
            </select>
        </div>
    `;
    // Todo: is getting its own ApplicationV2 anyway so fixing the typing is not worth it as long as it works
    // @ts-ignore
    const type = await foundry.applications.api.DialogV2.prompt({
      window: {
        title: game.i18n?.localize(
          "PABELLATOR.dialogs.add-advancement-dialog.title",
        ),
      },
      content,
      ok: {
        label: game.i18n?.localize("PABELLATOR.common.confirm"),
        callback: (
          event: PointerEvent,
          button: HTMLButtonElement,
          dialog: any,
        ) => {
          return dialog.element.querySelector('[name="advancementType"]').value;
        },
      },
      rejectClose: false,
    });

    if (!type) return;
    // Erstellen des ausgewählten Advancements.
    const AdvancementModel = AdvancementRegistry[type].dataClass;
    if (!AdvancementModel) {
      return;
    }
    const advancement = new AdvancementModel();
    // Todo: fix
    // @ts-ignore
    await this.item.update({
      [`system.advancements.${advancement.id}`]: advancement.toObject(),
    });
    RenderAdvancementSheet(this.item.system.advancements[advancement.id]);
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  private static async onViewAdvancement(
    this: SpeciesSheet,
    event: PointerEvent,
    target: HTMLElement,
  ) {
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
  private static async onRemoveAdvancement(
    this: SpeciesSheet,
    event: PointerEvent,
    target: HTMLElement,
  ) {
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
