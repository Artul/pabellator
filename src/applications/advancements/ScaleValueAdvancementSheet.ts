import {
  AdvancementSheet,
  IAdvancementRenderOptions,
  IAdvancementSheetConfiguration,
  IAdvancementSheetContext,
} from "../abstracts/AdvancementSheet";
import { DiceData } from "../../data-models/fields/DiceData";
import {
  ChangeActionHandler,
  ChangeActionsMixin,
} from "../../mixins/ChangeActionsMixin";
import { DeepPartial } from "fvtt-types/utils";
import { ScaleValueAdvancementData } from "../../data-models/advancements/ScaleValueAdvancementData";
import HandlebarsApplicationMixin = foundry.applications.api.HandlebarsApplicationMixin;

interface IScaleValueAdvancementSheetContext extends IAdvancementSheetContext {
  diceDenominationOptions: number[] | Record<number, string> | undefined;
}

export class ScaleValueAdvancementSheet extends ChangeActionsMixin(
  AdvancementSheet<
    ScaleValueAdvancementData,
    IScaleValueAdvancementSheetContext
  >,
) {
  static override CHANGE_ACTIONS: Record<
    string,
    ChangeActionHandler<any, any>
  > = {
    updateScalingLevel: this.onScalingLevelUpdate,
  };
  static override DEFAULT_OPTIONS: DeepPartial<IAdvancementSheetConfiguration> =
    {
      ...super.DEFAULT_OPTIONS,
      actions: {
        ...super.DEFAULT_OPTIONS.actions,
        addScaling: ScaleValueAdvancementSheet.onAddScaling,
        removeScaling: ScaleValueAdvancementSheet.onRemoveScaling,
      },
    };
  static override PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  > = {
    ...super.PARTS,
    header: {
      template:
        "systems/pabellator/templates/dialogs/advancements/scale-value/ScaleValueHeader.hbs",
    },
    scaling: {
      template:
        "systems/pabellator/templates/dialogs/advancements/scale-value/ScaleValueScalingTable.hbs",
    },
  };
  protected override _configureRenderOptions(
    options: DeepPartial<IAdvancementRenderOptions>,
  ) {
    super._configureRenderOptions(options);
    options.parts = ["editToggle", "header", "scaling"];
  }
  protected override async _prepareContext(
    options: DeepPartial<IAdvancementRenderOptions>,
  ): Promise<IScaleValueAdvancementSheetContext> {
    const baseData = await super._prepareContext(options);
    const field = DiceData.schema.fields
      .diceDenomination as foundry.data.fields.NumberField;
    const choices =
      typeof field.choices === "function" ? field.choices() : field.choices;

    return {
      ...baseData,
      diceDenominationOptions: choices,
    };
  }
  private static async onAddScaling(
    this: ScaleValueAdvancementSheet,
    event: PointerEvent,
    target: HTMLElement,
  ) {
    const newEntryLevel =
      Number(
        Object.keys(this.advancement.scaling)?.sort(
          (a, b) => Number(b) - Number(a),
        )?.[0] ?? 0,
      ) + 1;
    await this.advancement.update({
      [`scaling.${newEntryLevel}`]: {
        diceAmount: null,
        diceDenomination: null,
        bonus: "",
      },
    });
  }
  private static async onRemoveScaling(
    this: ScaleValueAdvancementSheet,
    event: PointerEvent,
    target: HTMLElement,
  ) {
    const level = target.dataset.level;
    await this.advancement.update({
      [`scaling.-=${level}`]: null,
    });
  }

  private static async onScalingLevelUpdate(
    this: ScaleValueAdvancementSheet,
    event: Event,
    target: HTMLInputElement,
  ) {
    const oldLevel = Number(target.dataset.level);
    const inputValue = Number(target.value);
    const newLevel = Math.trunc(inputValue);
    if (newLevel === oldLevel) {
      return;
    }
    if (!Number.isFinite(newLevel) || newLevel < 1) {
      // Todo: localize
      ui.notifications?.warn("Das Level muss mindestens 1 betragen.");
      target.value = String(oldLevel);
      return;
    }
    if (inputValue !== newLevel) {
      // Todo: localize
      ui.notifications?.info(`Das Level wurde auf ${newLevel} abgerundet.`);
      target.value = String(newLevel);
    }
    const scaling = this.advancement.scaling;
    if (scaling[newLevel]) {
      // Todo: localize
      ui.notifications?.warn(
        "Für dieses Level existiert bereits ein Skalierungswert.",
      );
      target.value = String(oldLevel);
      return;
    }
    const entry = scaling[oldLevel];
    const value =
      entry instanceof foundry.abstract.DataModel ? entry.toObject() : entry;
    await this.advancement.update({
      [`scaling.-=${oldLevel}`]: null,
      [`scaling.${newLevel}`]: value,
    });
  }
}
