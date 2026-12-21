Hooks.on("combatTurnChange", async (combat, prior, current) => {
  const priorActor = combat.combatants.get(prior.combatantId)?.actor;
  if (priorActor?.system?.movement?.granted > 0) {
    await priorActor.update({ "system.movement.granted": 0 });
  }

  const currentActor = combat.combatants.get(current.combatantId)?.actor;
  if (currentActor?.system?.movement?.granted > 0) {
    await currentActor.update({ "system.movement.granted": 0 });
  }
});

Hooks.on("deleteCombat", async (combat) => {
  for (const combatant of combat.combatants) {
    if (combatant.actor?.system?.movement?.granted > 0) {
      await combatant.actor.update({ "system.movement.granted": 0 });
    }
  }
});
