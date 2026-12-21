export class PaBellatorTokenRuler extends foundry.canvas.placeables.tokens.TokenRuler {
  /**
   * Prüft, ob wir in einem aktiven Kampf sind und der Token einen Akteur hat
   */
  get _isCombatMovementActive() {
    return Boolean(game.combat?.started && this.token?.actor);
  }

  /**
   * Liest die berechnete Bewegungsreichweite des Akteurs aus
   */
  _getGrantedMovement() {
    return this.token?.actor?.system?.movement?.granted ?? 0;
  }
  /**
   * Berechnet die bereits im aktuellen Zug verbrauchte Bewegungsdistanz aus der movementHistory (v13)
   */
  _getUsedMovement() {
    const history = this.token?.document?.movementHistory;
    if (!Array.isArray(history) || history.length === 0) {
      return 0;
    }
    return history.reduce((sum, waypoint) => sum + (waypoint.cost ?? 0), 0);
  }

  /**
   * Gesamtdistanz = bereits im Zug gelaufen + aktueller geplanter Pfad
   */
  _getTotalTurnCost(waypoint) {
    return this._getUsedMovement() + (waypoint.measurement?.cost ?? 0);
  }

  /**
   * Färbt den Pfad und die Felder NUR im aktiven Kampf ein
   */
  _getSegmentStyle(waypoint) {
    const style = super._getSegmentStyle(waypoint);
    if (!this._isCombatMovementActive) {
      return style;
    }

    const grantedMovement = this._getGrantedMovement();
    const totalCost = this._getTotalTurnCost(waypoint);
    if (totalCost <= grantedMovement) {
      style.color = 0x2ecc71; // Grün: Normale Bewegung
    } else if (totalCost <= grantedMovement + 1.5) {
      style.color = 0xf1c40f; // Gelb/Orange: Sprint / Doppelte Bewegung
    } else {
      style.color = 0xe74c3c; // Rot: Außerhalb der Reichweite
    }

    return style;
  }

  /**
   * Zeigt "Aktuell / Max m" NUR im aktiven Kampf im Tooltip an
   */
  _getWaypointLabelContext(waypoint, state) {
    const context = super._getWaypointLabelContext(waypoint, state);
    if (!context || !this._isCombatMovementActive) {
      return super._getWaypointLabelContext(waypoint, state);
    }

    const grantedMovement = this._getGrantedMovement();
    const units = canvas.scene?.grid?.units || "m";
    const totalCost = Math.round(this._getTotalTurnCost(waypoint) * 100) / 100;
    context.cost = {
      total: `${totalCost} / ${grantedMovement}`,
      units,
    };
    return context;
  }
}