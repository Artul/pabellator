import { BaseActorBehavior } from "./abstracts/BaseActorBehavior.ts";

export class PlayerCharacterBehavior extends BaseActorBehavior {
  async canAddItem(item) {
    // Todo: localize
    return this._checkItemLimit(
      item,
      "species",
      1,
      `${this.parentActor.name} kann nur eine einzige Spezies haben.`,
    );
  }
  /**
   * Fügt dem Akteur für den aktuellen Kampfzug Bewegungsreichweite hinzu.
   * @param {number} [amount] - Meter, die hinzugefügt werden (Standard: volle Bewegungsrate des Akteurs)
   */
  async grantMovement(amount = null) {
    const add = amount ?? this.parentActor.system.movement.speed;
    const current = this.parentActor.system.movement.granted || 0;
    await this.parentActor.update({ "system.movement.granted": current + add });
  }
}
