import { GetMeasureTemplateCornerCoordinates } from "./utils/GetMeasureTemplateCornerCoordinates";
import { TokenDocument } from "fvtt-types/configuration";
import { DeepReadonly } from "fvtt-types/utils";

export const InitSpectatorCamera = () => {
  if (
    // @ts-ignore
    game.user?.id !== game.settings?.get("pabellator", "spectator-user") ||
    // @ts-ignore
    !game.settings?.get("pabellator", "enable-spectator-camera")
  ) {
    return;
  }
  pabellator.spectatorCamera = new SpectatorCamera();
};
const minimumMoveDistance = 50;
const minimumScaleDifference = 0.05;
interface ICoordinate {
  x: number;
  y: number;
}
interface ITokenData extends ICoordinate {
  tokenId: string;
}
interface ICombatantData extends ITokenData {
  userId: string;
}
export class SpectatorCamera {
  private _hooks: number[] = []; // Store registered Hooks for later destruction
  private _isInCombat: boolean = false;
  private _currentCombatant: ICombatantData | null = null;
  private _combatTargets: Map<string, ITokenData[]> = new Map<
    string,
    ITokenData[]
  >(); // stores who is targeting which tokens { userId: { tokenId, x, y } }
  private _lastPlayerLocations: Map<any, any>;
  private _lastCameraLocation: ICoordinate | null = null;
  private _lastCameraScale: number | null = null;
  private _activeImagePopout: Application | null = null;
  private _activeImageTimeout: NodeJS.Timeout | null = null;
  constructor() {
    this._lastPlayerLocations = new Map(); // stores last known location for each player so we can update view in a way that keeps all player visible if one moves far away
    this._lastCameraLocation = null;
    this._lastCameraScale = null;
    this._activeImagePopout = null;
    this._activeImageTimeout = null;
    this.RegisterHooks();
    this.UpdatePlayerCharacters();
    if (canvas?.dimensions) {
      canvas.dimensions.scale.min = 0;
    }
  }
  Destroy() {
    for (const hookId of this._hooks) {
      // @ts-ignore
      Hooks.off(hookId);
    }
    this._hooks = [];
  }
  RegisterHooks() {
    this._hooks.push(
      Hooks.on("moveToken", this.OnMoveToken.bind(this)),
      Hooks.on("targetToken", this.OnTargetToken.bind(this)),
      Hooks.on("combatTurnChange", this.OnCombatTurnChange.bind(this)),
      Hooks.on("deleteCombat", this.OnDeleteCombat.bind(this)),
      Hooks.on("canvasReady", this.OnCanvasReady.bind(this)),
      Hooks.on(
        "createMeasuredTemplate",
        this.OnCreateMeasureTemplate.bind(this),
      ),
      Hooks.on(
        "updateMeasuredTemplate",
        this.OnUpdateMeasureTemplate.bind(this),
      ),
      Hooks.on(
        "deleteMeasuredTemplate",
        this.OnDeleteMeasureTemplate.bind(this),
      ),
      Hooks.on("userConnected", this.OnUserConnected.bind(this)),
      // @ts-ignore
      Hooks.on("renderImagePopout", this.OnRenderImagePopout.bind(this)),
    );
    game.socket?.on("userActivity", (userId, data) => {
      if (data.ping != null && data.cursor != null) {
        this.PanToCoordinatesArray(
          [...this._lastPlayerLocations.values(), data.cursor],
          true,
        );
      }
    });
  }

  /**
   * A hook event that fires for every Token document that was moved after conclusion of an update workflow. This hook fires for all connected clients after the update has been processed.
   *
   * @param {TokenDocument} document The existing TokenDocument which was updated
   * @param {DeepReadonly<TokenDocument.MovementOperation>} movement The movement of the Token
   * @param {Partial<DatabaseUpdateOperation>} operation The update operation that contains the movement
   * @param {documents.User} user The User that requested the update operation
   * @returns {void}
   */
  OnMoveToken(
    document: TokenDocument,
    movement: DeepReadonly<TokenDocument.MovementOperation>,
    operation: unknown,
    user: User,
  ) {
    const tokenWidth = document.width * (game.canvas?.grid?.size ?? 1);
    const tokenHeight = document.height * (game.canvas?.grid?.size ?? 1);

    const startCoordinates = {
      x: document.x + tokenWidth / 2,
      y: document.y + tokenHeight / 2,
    };
    const endCoordinates = {
      x: movement.destination.x + tokenWidth / 2,
      y: movement.destination.y + tokenHeight / 2,
    };

    const startVisible =
      game.canvas?.visibility?.testVisibility(startCoordinates) ?? false;
    // Todo: check if document.visible is enough
    // @ts-ignore
    const endVisible = document._object?.visible;

    const isPlayerToken = this._lastPlayerLocations.has(document.actorId);
    if (!this._isInCombat && !isPlayerToken) {
      return;
    }

    if (isPlayerToken) {
      this._lastPlayerLocations.set(document.actorId, endCoordinates);
    }

    /*const isTeleportMovement = operation.teleport; // operation.teleport => deprecation warning...
        if (isTeleportMovement) {
            if (!endVisible) {
                return;
            }
            this.PanToCoordinatesArray([endCoordinates]);
            return;
        }*/
    if (!startVisible && !endVisible) {
      return;
    }
    this.PanToCoordinatesArray([startCoordinates, endCoordinates]);
  }
  /**
   * A hook event that fires when a token is targeted or un-targeted.
   *
   * @param {documents.User} user The User doing the targeting
   * @param {canvas.placeables.Token} token The targeted Token
   * @param {boolean} targeted Whether the Token has been targeted or untargeted
   * @returns {void}
   */
  OnTargetToken(
    user: User.Implementation,
    token: Token.Implementation,
    targeted: boolean,
  ) {
    // Todo: Test if user.id is enough
    if (!user._id) {
      return;
    }
    if (!this._combatTargets.has(user._id)) {
      this._combatTargets.set(user._id, []);
    }
    const oldTargetList = this._combatTargets.get(user._id) ?? [];
    if (targeted) {
      this._combatTargets.set(user._id, [
        ...oldTargetList,
        { tokenId: token.id ?? "", x: token.x, y: token.y },
      ]);
    } else {
      this._combatTargets.set(
        user._id,
        oldTargetList.filter((entry) => entry.tokenId !== token.id),
      );
    }
    if (!this._isInCombat || user._id != this._currentCombatant?.userId) {
      return;
    }
    this.PanToCurrentCombatant();
  }

  /**
   * A hook event which fires when the turn order of a Combat encounter is progressed. This event fires on all clients after the database update has occurred for the Combat.
   *
   * @param {documents.Combat} combat The Combat encounter for which the turn order has changed
   * @param {CombatHistoryData} prior The prior turn state
   * @param {CombatHistoryData} current The new turn state
   * @returns {void}
   */
  OnCombatTurnChange(
    combat: Combat.Implementation,
    prior: Combat.HistoryData,
    current: Combat.HistoryData,
  ) {
    this._isInCombat = true;
    const token = game.canvas?.scene?.tokens
      .values()
      .find((token) => token._id === current.tokenId);
    // Todo: Test if token.visible is enough
    // @ts-ignore
    if (token == null || token._object?.visible === false) {
      this._currentCombatant = null;
      return;
    }
    const user = game.users
      ?.values()
      .find((user) => user.character?._id === token.actorId);
    const gmUser = game.users?.values().find((user) => user.isGM);
    this._currentCombatant = {
      userId: user?._id ?? gmUser?._id ?? "",
      tokenId: token._id,
      x: token.x,
      y: token.y,
    };
    this.PanToCurrentCombatant();
  }

  /**
   * A hook event that fires for every Document type after conclusion of an deletion workflow.
   *
   * @param {Document<object, DocumentConstructionContext>} document The new Document instance which was deleted
   * @param {Partial<DatabaseCreateOperation>} options Additional options which modified the deletion request
   * @param {String} userId The ID of the User who triggered the deletion workflow
   */
  OnDeleteCombat(document: unknown, options: unknown, userId: string) {
    this._isInCombat = false;
    this.PanToCoordinatesArray(this._lastPlayerLocations.values());
  }
  /**
   * A hook event that fires when the Canvas is ready.
   * @param {canvas.Canvas} canvas The Canvas which is now ready for use
   * @returns {void}
   */
  OnCanvasReady(canvas: unknown) {
    this.UpdatePlayerCharacters();
    this.PanToCoordinatesArray(this._lastPlayerLocations.values());
  }

  /**
   * A hook event that fires for every embedded Document type after conclusion of a creation workflow.
   *
   * @param {Document<object, DocumentConstructionContext>} document The new Document instance which has been created
   * @param {Partial<DatabaseCreateOperation>} options Additional options which modified the creation request
   * @param {String} userId The ID of the User who triggered the creation workflow
   */
  OnCreateMeasureTemplate(document: unknown, options: unknown, userId: string) {
    const panCoordinatesArray = GetMeasureTemplateCornerCoordinates(document);
    if (this._isInCombat) {
      if (this._currentCombatant != null) {
        panCoordinatesArray.push(this._currentCombatant);
      }
    } else {
      panCoordinatesArray.push(...this._lastPlayerLocations.values());
    }
    this.PanToCoordinatesArray(panCoordinatesArray);
  }

  /**
   * A hook event that fires for every Document type after conclusion of an update workflow.
   *
   * @param {Document<object, DocumentConstructionContext>} document The existing Document which was updated
   * @param {object} changed Differential data that was used to update the document
   * @param {Partial<DatabaseCreateOperation>} options Additional options which modified the update request
   * @param {String} userId The ID of the User who triggered the update workflow
   */
  OnUpdateMeasureTemplate(
    document: unknown,
    changed: unknown,
    options: unknown,
    userId: string,
  ) {
    const panCoordinatesArray = GetMeasureTemplateCornerCoordinates(document);
    if (this._isInCombat) {
      if (this._currentCombatant != null) {
        panCoordinatesArray.push(this._currentCombatant);
      }
    } else {
      panCoordinatesArray.push(...this._lastPlayerLocations.values());
    }
    this.PanToCoordinatesArray(panCoordinatesArray);
  }

  /**
   * A hook event that fires for every Document type after conclusion of an deletion workflow.
   *
   * @param {Document<object, DocumentConstructionContext>} document The Document instance of the measure template
   * @param {Partial<DatabaseCreateOperation>} options Additional options which modified the deletion request
   * @param {String} userId The ID of the User who triggered the deletion workflow
   */
  OnDeleteMeasureTemplate(document: unknown, options: unknown, userId: string) {
    const panCoordinatesArray = [];
    if (this._isInCombat) {
      if (this._currentCombatant != null) {
        panCoordinatesArray.push(this._currentCombatant);
      }
    } else {
      panCoordinatesArray.push(...this._lastPlayerLocations.values());
    }
    this.PanToCoordinatesArray(panCoordinatesArray);
  }

  /**
   * A hook event that fires whenever some other User joins or leaves the game session.
   *
   * @param {documents.User} user The User who has connected or disconnected
   * @param {boolean} connected Is the user now connected (true) or disconnected (false)
   */
  OnUserConnected(user: User, connected: boolean) {
    if (connected) {
      this.UpdatePlayerCharacter(user);
      return;
    }
    this._lastPlayerLocations.delete(user.character?._id);
  }

  /**
   * A hook event that fires whenever an ApplicationV1 is rendered. Substitute the "ApplicationV1" in the hook event to target a specific ApplicationV1 type, for example "renderMyApplication". Each ApplicationV1 class in the inheritance chain will also fire this hook, i.e. "renderApplication" will also fire. The hook provides the pending application HTML which will be added to the DOM. Hooked functions may modify that HTML or attach interactive listeners to it.
   *
   * @param {Application} application The ApplicationV1 instance being rendered
   * @param {JQuery} html The inner jQuery of the document that will be displayed and may be modified
   * @param {object} data The object of data used when rendering the application
   */
  OnRenderImagePopout(application: Application, html: JQuery, data: unknown) {
    if (this._activeImagePopout && this._activeImagePopout !== application) {
      this._activeImagePopout.close();
    }
    if (this._activeImageTimeout) {
      clearTimeout(this._activeImageTimeout);
    }
    this._activeImagePopout = application;
    const timeoutSeconds: number =
      (game.settings?.get(
        // @ts-ignore
        "pabellator",
        "image-popout-timeout",
      ) as number) ?? 1000;
    this._activeImageTimeout = setTimeout(() => {
      if (this._activeImagePopout === application) {
        application.close();
        this._activeImagePopout = null;
        this._activeImageTimeout = null;
      }
    }, timeoutSeconds * 1000);
  }

  /**
   * A hook event that fires whenever combat changes
   */
  ToggleCombatMode() {
    this._isInCombat = !this._isInCombat;
    if (!this._isInCombat) {
      this.PanToCoordinatesArray(this._lastPlayerLocations.values());
      return;
    }
    const currentCombat = game.combats
      ?.values()
      .find((combat) => combat.active);
    if (currentCombat == null) {
      return;
    }
    const token = game.canvas?.scene?.tokens
      .values()
      .find((token) => token._id === currentCombat.current.tokenId);
    // @ts-ignore
    if (token == null || token._object?.visible === false) {
      this._currentCombatant = null;
      return;
    }
    const user = game.users
      ?.values()
      .find((user) => user.character?._id === token.actorId);
    const gmUser = game.users?.values().find((user) => user.isGM);
    this._currentCombatant = {
      userId: user?._id ?? gmUser?._id ?? "",
      tokenId: token._id,
      x: token.x,
      y: token.y,
    };
    this.PanToCurrentCombatant();
  }

  /*
   * Helper Funktions
   */

  UpdatePlayerCharacters() {
    this._lastPlayerLocations.clear();
    for (const user of game.users ?? []) {
      this.UpdatePlayerCharacter(user);
    }
  }
  UpdatePlayerCharacter(user: User) {
    if (user.character == null) {
      return;
    }
    const characterId = user.character._id;
    const token = game.canvas?.scene?.tokens
      .values()
      .find((token) => token.actorId === characterId);
    // @ts-ignore
    if (token == null || token._object?.visible === false) {
      return;
    }
    this._lastPlayerLocations.set(characterId, { x: token.x, y: token.y });
  }
  PanToCurrentCombatant() {
    const panCoordinatesArray: ICoordinate[] = [];
    if (this._currentCombatant != null) {
      panCoordinatesArray.push(this._currentCombatant);
    }
    const userId =
      this._currentCombatant?.userId ??
      game.users?.values().find((user) => user.isGM)?._id;
    if (userId != null && this._combatTargets.has(userId)) {
      const targets = this._combatTargets.get(userId) ?? [];
      panCoordinatesArray.push(...targets);
    }
    this.PanToCoordinatesArray(panCoordinatesArray);
  }
  PanToCoordinatesArray(coordinates: Iterable<ICoordinate>, quick = false) {
    if (!Array.isArray(coordinates)) {
      return;
    }
    const xCoordinates = coordinates.map((coordinate) => coordinate.x);
    const yCoordinates = coordinates.map((coordinate) => coordinate.y);
    const lowestX = Math.min(...xCoordinates);
    const lowestY = Math.min(...yCoordinates);
    const highestX = Math.max(...xCoordinates);
    const highestY = Math.max(...yCoordinates);
    const deltaX = highestX - lowestX;
    const deltaY = highestY - lowestY;
    const targetX = lowestX + deltaX / 2;
    const targetY = lowestY + deltaY / 2;

    const padding = 200;
    const requiredWidth = Math.max(deltaX + padding, 400);
    const requiredHeight = Math.max(deltaY + padding, 400);
    const scaleX = window.innerWidth / requiredWidth;
    const scaleY = window.innerHeight / requiredHeight;
    let targetScale = Math.min(scaleX, scaleY);
    targetScale = Math.max(
      game.canvas?.dimensions?.scale.min ?? 0,
      targetScale,
    );
    targetScale = Math.min(
      game.canvas?.dimensions?.scale.default ?? 0,
      targetScale,
    );

    // Prevent unnecessary panning
    if (this._lastCameraLocation !== null) {
      const deltaCameraX = targetX - this._lastCameraLocation.x;
      const deltaCameraY = targetY - this._lastCameraLocation.y;

      const distanceSquared =
        deltaCameraX * deltaCameraX + deltaCameraY * deltaCameraY;
      const scaleDifference = Math.abs(
        targetScale - (this._lastCameraScale ?? 0),
      );

      const shouldMove =
        distanceSquared >= minimumMoveDistance * minimumMoveDistance;
      const shouldScale = scaleDifference >= minimumScaleDifference;

      if (!shouldMove && !shouldScale) {
        return;
      }
    }
    this._lastCameraLocation = { x: targetX, y: targetY };
    this._lastCameraScale = targetScale;
    game.canvas?.animatePan({
      scale: targetScale,
      x: targetX,
      y: targetY,
      duration: quick ? 500 : 2500,
    });
  }
}
