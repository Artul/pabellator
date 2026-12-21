export async function MigrateItem(oldItemType, newItemType) {
  // 1. Welt-Items (in der Item-Sidebar) migrieren
  const worldLootItems = game.items.filter((item) => item.type === oldItemType);
  for (const item of worldLootItems) {
    await item.update({
      type: newItemType,
      "==system": {
        ...item.system,
      }}, { recursive: false });
  }
  // 2. Embedded Items in allen Welt-Actors (Charaktere, NPCs, etc.) migrieren
  for (const actor of game.actors) {
    const actorLootItems = actor.items.filter((item) => item.type === oldItemType);
    if (actorLootItems.length > 0) {
      await actor.updateEmbeddedDocuments(
        "Item",
        actorLootItems.map((item) => ({
          _id: item.id,
          type: newItemType,
          "==system": {
            ...item.system,
          }
        })),
        { recursive: false }
      );
    }
  }
  // 3. Embedded Items auf unlinked Tokens in allen Szenen migrieren
  for (const scene of game.scenes) {
    for (const token of scene.tokens) {
      if (token.actorLink || !token.actor) continue;
      const tokenLootItems = token.actor.items.filter((item) => item.type === oldItemType);
      if (tokenLootItems.length > 0) {
        await token.actor.updateEmbeddedDocuments(
          "Item",
          tokenLootItems.map((item) => ({
            _id: item.id,
            type: newItemType,
            "==system": {
              ...item.system,
            }
          })),
          { recursive: false }
        );
      }
    }
  }
  if (worldLootItems.length > 0) {
    ui.notifications.info(`Migration abgeschlossen: ${oldItemType}-Items wurden zu ${newItemType}-Items umgewandelt.`);
  }
}