import { BaseItemBehavior } from "./behaviors/abstracts/BaseItemBehavior.js";

const ItemBehaviorRegistry: Record<string, typeof BaseItemBehavior> = {};

export class PaBellatorItem extends Item {
  protected _behavior?: BaseItemBehavior;
  /** @returns {BaseItemBehavior} */
  get behavior() {
    if (!this._behavior) {
      const BehaviorClass = ItemBehaviorRegistry[this.type] ?? BaseItemBehavior;
      this._behavior = new BehaviorClass(this);
    }
    return this._behavior;
  }
  /** @override */
  // @ts-ignore
  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);
    if (allowed === false) {
      return false;
    }
    // Wenn das Item auf einem Actor erstellt wird, entscheidet dessen Behavior!
    if (this.parent instanceof Actor) {
      return this.parent.behavior.canAddItem(this);
    }
  }
  /** @override */
  prepareDerivedData() {
    super.prepareDerivedData();
    this.behavior.prepareDerivedData();
  }

  /**
   * Eigene System-Methode, die an das spezifische Behavior delegiert
   */
  async use(options = {}) {
    return this.behavior.use(options);
  }
}
