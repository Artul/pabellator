export class BaseItemBehavior {
  public parentItem: Item;
  /** @param {PaBellatorItem} parentItem */
  public constructor(parentItem: Item) {
    this.parentItem = parentItem;
  }

  /**
   * Wird während der Datenberechnung des Items aufgerufen.
   * Ideal, um abgeleitete Werte zu berechnen oder Boni auf den parentActor anzuwenden.
   */
  prepareDerivedData() {}

  /**
   * Standard-Aktion, wenn ein Item benutzt wird.
   * @param {object} [options]
   */
  async use(options = {}) {}
}
