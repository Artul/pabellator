import { AdvancementSheet } from "../abstracts/AdvancementSheet.js";
import { DiceData } from "../../data-models/fields/DiceData.ts";
import { ChangeActionsMixin } from "../../mixins/ChangeActionsMixin.ts";

export class ScaleValueAdvancementSheet extends ChangeActionsMixin(
  AdvancementSheet,
) {
  static CHANGE_ACTIONS = {
    updateScalingLevel: this.#onScalingLevelUpdate,
  };
  static DEFAULT_OPTIONS = {
    ...super.DEFAULT_OPTIONS,
    actions: {
      ...super.DEFAULT_OPTIONS.actions,
      addScaling: ScaleValueAdvancementSheet.#onAddScaling,
      removeScaling: ScaleValueAdvancementSheet.#onRemoveScaling,
    },
  };
  static PARTS = {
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
  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    options.parts = ["editToggle", "header", "scaling"];
  }
  async _prepareContext(options) {
    const baseData = await super._prepareContext(options);
    return {
      ...baseData,
      diceDenominationOptions: DiceData.schema.fields.diceDenomination.choices,
    };
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  static async #onAddScaling(event, target) {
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
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  static async #onRemoveScaling(event, target) {
    const level = target.dataset.level;
    await this.advancement.update({
      [`scaling.-=${level}`]: null,
    });
  }

  static async #onScalingLevelUpdate(event, target) {
    const oldLevel = Number(target.dataset.level);
    const inputValue = Number(target.value);
    const newLevel = Math.trunc(inputValue);
    if (newLevel === oldLevel) {
      return;
    }
    if (!Number.isFinite(newLevel) || newLevel < 1) {
      // Todo: localize
      ui.notifications.warn("Das Level muss mindestens 1 betragen.");
      target.value = oldLevel;
      return;
    }
    if (inputValue !== newLevel) {
      // Todo: localize
      ui.notifications.info(`Das Level wurde auf ${newLevel} abgerundet.`);
      target.value = newLevel;
    }
    const scaling = this.advancement.scaling;
    if (scaling[newLevel]) {
      // Todo: localize
      ui.notifications.warn(
        "Für dieses Level existiert bereits ein Skalierungswert.",
      );
      target.value = oldLevel;
      return;
    }
    const value = scaling[oldLevel].toObject();
    await this.advancement.update({
      [`scaling.-=${oldLevel}`]: null,
      [`scaling.${newLevel}`]: value,
    });
  }
}
