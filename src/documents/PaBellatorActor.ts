import { PlayerCharacterBehavior } from "./behaviors/PlayerCharacterBehavior.js";
import { BaseActorBehavior } from "./behaviors/abstracts/BaseActorBehavior";

const ActorBehaviorRegistry: Record<string, typeof BaseActorBehavior> = {
  character: PlayerCharacterBehavior,
};

export class PaBellatorActor extends Actor {
  protected _behavior?: BaseActorBehavior;
  /** @returns {BaseActorBehavior} */
  get behavior() {
    if (!this._behavior) {
      const BehaviorClass =
        ActorBehaviorRegistry[this.type] ?? BaseActorBehavior;
      this._behavior = new BehaviorClass(this);
    }
    return this._behavior;
  }
  /** @override */
  prepareBaseData() {
    super.prepareBaseData();
    this.behavior.prepareBaseData();
  }
  /** @override */
  prepareDerivedData() {
    super.prepareDerivedData();
    this.behavior.prepareDerivedData();
  }
}
