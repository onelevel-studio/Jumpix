// =========================================================
//                     MAIN — POINT D'ENTRÉE
// =========================================================

import { LoadingScene }      from "./scenes/LoadingScene.js";
import { TitlesScene }       from "./scenes/TitlesScene.js";
import { PassScene }         from "./scenes/PassScene.js";
import { MenuScene }         from "./scenes/MenuScene.js";
import { LevelScene }        from "./scenes/LevelScene.js";
import { ShopScene }         from "./scenes/ShopScene.js";
import { World1, World2, World3 }    from "./scenes/WorldScenes.js";
import { LevelEditorScene }  from "./scenes/LevelEditorScene.js";
import { MinigameScene }     from "./scenes/MinigameScene.js";
import { AccessoryScene }    from "./scenes/AccessoryScene.js";
import { SettingsScene }    from "./scenes/SettingsScene.js";
import { getOpt }            from "./utils/options.js";
import { EffectsScene, ChestScene } from "./scenes/RewardScenes.js";
import { applyTheme }        from "./utils/theme.js";
import { setupMobile }       from "./utils/mobile.js";
import {
  CreditsScene,
  Stats,
  ObjectivesScene,
  LeaderboardScene
} from "./scenes/OtherScenes.js";

setupMobile();
document.fonts?.load("20px Fredoka").catch(() => {});

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  backgroundColor: "#ADD8E6",
  input: { activePointers: 4 },
  physics: {
    default: "arcade",
    arcade: { gravity: { y: 650 }, debug: false }
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [
    LoadingScene,
    MenuScene,
    LevelScene,
    ShopScene,
    World1,
    SettingsScene,
    CreditsScene,
    Stats,
    World2,
    ObjectivesScene,
    LeaderboardScene,
    LevelEditorScene,
    MinigameScene,
    World3,
    AccessoryScene,
    EffectsScene,
    ChestScene,
    PassScene,
    TitlesScene
  ]
};

const game = new Phaser.Game(config);
applyTheme(game);
game.events.once("ready", () => { game.sound.mute = getOpt("mute"); });
