/**
 * Basis-Klasse für alle typspezifischen Actor-Verhaltensweisen
 */
export class BaseActorBehavior {
  /** @param {PaBellatorActor} parentActor */
  constructor(parentActor) {
    this.parentActor = parentActor;
  }
  prepareBaseData() {}
  prepareDerivedData() {}

  /**
   * Prüft, ob ein neues Item dieses Typs dem Actor hinzugefügt werden darf.
   * @param {PaBellatorItem} item - Das neu zu erstellende Item
   * @returns {boolean}
   */
  async canAddItem(item) {
    return true;
  }

  /**
   * Hilfsmethode für maximale Anzahl eines Item-Typs
   */
  _checkItemLimit(item, itemType, maxCount, customWarning) {
    if (item.type !== itemType) {
      return true;
    }
    const existingCount = this.parentActor.items.filter(i => i.type === itemType).length;
    if (existingCount >= maxCount) {
      const defaultMsg = maxCount === 0
        ? `${this.parentActor.name} darf keine Items vom Typ "${itemType}" besitzen.`
        : `${this.parentActor.name} darf maximal ${maxCount}x "${itemType}" besitzen.`;
      ui.notifications.warn(customWarning ?? defaultMsg);
      return false;
    }
    return true;
  }
}
