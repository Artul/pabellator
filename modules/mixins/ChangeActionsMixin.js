export const ChangeActionsMixin = (Base) => class extends Base {
  static CHANGE_ACTIONS = {};

  async _onChangeForm(formConfig, event) {
    const actionName = event.target?.dataset?.changeAction;
    if (actionName && actionName in this.constructor.CHANGE_ACTIONS) {
      event.stopPropagation();
      await this.constructor.CHANGE_ACTIONS[actionName].call(this, event, event.target);
      return;
    }
    super._onChangeForm(formConfig, event);
  }
};
