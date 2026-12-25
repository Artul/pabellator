/**
 * Basis-Klasse für alle typspezifischen Actor-Verhaltensweisen
 */
export class BaseActorBehavior {
  public parentActor: Actor;
  /** @param {PaBellatorActor} parentActor */
  public constructor(parentActor: Actor) {
    this.parentActor = parentActor;
  }
  prepareBaseData() {}
  prepareDerivedData() {}

  /**
   * Prüft, ob ein neues Item dieses Typs dem Actor hinzugefügt werden darf.
   * @param {PaBellatorItem} item - Das neu zu erstellende Item
   * @returns {boolean}
   */
  async canAddItem(item: Item) {
    return true;
  }

  /**
   * Hilfsmethode für maximale Anzahl eines Item-Typs
   */
  _checkItemLimit(
    item: Item,
    itemType: string,
    maxCount: number,
    customWarning: string,
  ) {
    if (item.type !== itemType) {
      return true;
    }
    const existingCount = this.parentActor.items.filter(
      (item) => item.type === itemType,
    ).length;
    if (existingCount >= maxCount) {
      const defaultMsg =
        maxCount === 0
          ? `${this.parentActor.name} darf keine Items vom Typ "${itemType}" besitzen.`
          : `${this.parentActor.name} darf maximal ${maxCount}x "${itemType}" besitzen.`;
      ui.notifications?.warn(customWarning ?? defaultMsg);
      return false;
    }
    return true;
  }
}
