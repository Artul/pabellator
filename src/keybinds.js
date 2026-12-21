export const InitKeybinds = () => {
    game.keybindings.register("pabellator", "toggle-ui", {
        name: game.i18n.localize("PABELLATOR.keybindings.toggle-ui.name"),
        hint: game.i18n.localize("PABELLATOR.keybindings.toggle-ui.hint"),
        editable: [
            {
                key: "KeyH"
            }
        ],
        restricted: false,
        onDown: () => {
            ToggleUI();
            return true;
        }
    });
    game.keybindings.register("pabellator", "toggle-spectator-combat-mode", {
        name: game.i18n.localize("PABELLATOR.keybindings.toggle-spectator-combat-mode.name"),
        hint: game.i18n.localize("PABELLATOR.keybindings.toggle-spectator-combat-mode.hint"),
        editable: [
            {
                key: "KeyK"
            }
        ],
        restricted: false,
        onDown: () => {
            if (game.pabellator.spectatorCamera == null && game.user.isGM) {
                game.socket.emit("module.pabellator", "toggle-combat-mode");
            }
            game.pabellator.spectatorCamera?.ToggleCombatMode();
            return true;
        }
    });
};

const ToggleUI = () => {
    document.body.classList.toggle("pabellator-hide-ui");
};
