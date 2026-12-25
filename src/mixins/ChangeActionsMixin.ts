export function ChangeActionsMixin<
  TBase extends AnyConstructor<foundry.applications.api.ApplicationV2.Any>,
>(Base: TBase) {
  abstract class ChangeActionsClass extends Base {
    static CHANGE_ACTIONS: Record<string, ChangeActionHandler<any, any>> = {};

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    constructor(...args: any[]) {
      super(...args);
    }

    protected override _onChangeForm(
      formConfig: foundry.applications.api.ApplicationV2.FormConfiguration,
      event: Event,
    ): void {
      const target = event.target as HTMLElement | null;
      const actionName = target?.dataset?.changeAction;
      const ctor = this.constructor as unknown as ChangeActionsStatic;

      if (target && actionName && actionName in ctor.CHANGE_ACTIONS) {
        event.stopPropagation();
        void ctor.CHANGE_ACTIONS[actionName].call(this, event, target);
        return;
      }

      super._onChangeForm(formConfig, event);
    }
  }

  // Gibt den vollen ursprünglichen Typ TBase + unsere Mixin-Erweiterung zurück!
  return ChangeActionsClass as unknown as TBase & ChangeActionsStatic;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyConstructor<T = object> = abstract new (...args: any[]) => T;

// Typ für einzelne Change-Action-Handler
export type ChangeActionHandler<
  TThis = unknown,
  TTarget extends HTMLElement = HTMLElement,
> = (this: TThis, event: Event, target: TTarget) => Promise<void> | void;

export interface ChangeActionsStatic {
  CHANGE_ACTIONS: Record<string, ChangeActionHandler<any, any>>;
}
