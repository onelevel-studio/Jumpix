// =========================================================
//                       WORLD 1
// =========================================================
import { gameVolume, playerCoins, completedLevels, bestTimes } from "../globals.js";
import { createSnow } from "../utils/gameObjects.js";

// ── Fonction partagée de rendu de liste de niveaux ────────
function renderLevelList(scene, levels, x, startY, allLevels) {
  levels.forEach(niv => {
    const idx  = allLevels.indexOf(niv.scene);
    const prev = idx > 0 ? allLevels[idx - 1] : null;
    const unlocked = !prev || !!completedLevels[prev];

    const color = unlocked ? "#ffffff" : "#888888";
    const label = unlocked ? niv.nom : `🔒 ${niv.nom.replace("➡ ", "")}`;

    const btn = scene.add.text(x, startY, label, {
      fontSize: "34px", color
    }).setOrigin(0.5);

    if (unlocked) {
      btn.setInteractive();
      btn.on("pointerdown", () => {
        scene.sound.play("select", { volume: gameVolume });
        scene.scene.start("LevelScene", { levelKey: niv.scene });
      });
      btn.on("pointerover", () => btn.setStyle({ color: "#00FFFF" }));
      btn.on("pointerout",  () => btn.setStyle({ color: "#ffffff" }));
    }

    if (completedLevels[niv.scene]) {
      const ms    = bestTimes[niv.scene];
      const badge = ms !== undefined ? `⏱ ${(ms / 1000).toFixed(2)}s` : "✅";
      scene.add.text(x + 115, startY, badge, {
        fontSize: "16px", color: "#00FF99"
      }).setOrigin(0.5);
    }

    startY += 60;
  });
}

export class World1 extends Phaser.Scene {
  constructor() { super("World1"); }

  create() {
    // Remise à zéro de l'easter egg à chaque entrée dans la scène
    this.chien = null;

    // ── Titre (avec easter egg : double clic, pause, clic) ──
    const titre = this.add.text(400, 80, "World 1", { fontSize: "50px", color: "#ffffff" })
      .setOrigin(0.5)
@@ -55,18 +16,18 @@ export class World1 extends Phaser.Scene {

    titre.on("pointerdown", pointer => {
      if (!pointer.leftButtonDown()) return;
      const now = this.time.now;
      const now = pointer.downTime;
      console.log("clic sur le titre", now, doubleClicA);

      // Étape 2 : le clic simple après le double clic
      if (doubleClicA !== null) {
        const delai = now - doubleClicA;
        doubleClicA = null;
        if (delai <= 300) return;       // triple clic trop rapide : on recommence
        if (delai <= 300) return;
        if (delai <= 2000) {
          this._easterEgg();
          return;
        }
        // trop tard : ce clic compte comme un nouveau premier clic
      }

      // Étape 1 : le double clic
@@ -172,116 +133,3 @@ export class World1 extends Phaser.Scene {
    g.lineBetween(0, 20, 7, 18);
  }
}

// =========================================================
//                       WORLD 2
// =========================================================
export class World2 extends Phaser.Scene {
  constructor() { super("World2"); }

  create() {
    createSnow(this);

    this.add.text(400, 80, "World 2", { fontSize: "50px", color: "#ffffff" }).setOrigin(0.5);
    this.add.text(780, 20, `💰 ${playerCoins}`, {
      fontSize: "28px", color: "#ffff00"
    }).setOrigin(1, 0);

    const menuBtn = this.add.text(5, 5, "←", {
      fontSize: "24px", color: "#ffffff",
      backgroundColor: "#00BFFF", padding: { x: 7, y: 4 }
    }).setInteractive();
    menuBtn.on("pointerdown", () => {
      this.sound.play("menu", { volume: gameVolume });
      this.scene.start("MenuScene");
    });

    const prec = this.add.text(10, 280, "◀", {
      fontSize: "24px", color: "#ffffff",
      backgroundColor: "#00BFFF", padding: { x: 7, y: 4 }
    }).setInteractive();
    prec.on("pointerdown", () => {
      this.sound.play("menu", { volume: gameVolume });
      this.scene.start("World1");
    });

    const w3Unlocked = !!completedLevels["Level16"];
    const next = this.add.text(700, 280, "▶", {
      fontSize: "24px",
      color: w3Unlocked ? "#ffffff" : "#888888",
      backgroundColor: w3Unlocked ? "#00BFFF" : "#444444",
      padding: { x: 7, y: 4 }
    });
    if (w3Unlocked) {
      next.setInteractive();
      next.on("pointerdown", () => {
        this.sound.play("menu", { volume: gameVolume });
        this.scene.start("World3");
      });
    }

    // Level9 débloqué si Level8 terminé, puis déblocage 1 par 1
    const allW2 = [
      "Level8", "Level9", "Level10", "Level11", "Level12",
      "Level13", "Level14", "Level15", "Level16"
    ];
    const col1W2 = [
      { nom: "➡ Level 9",  scene: "Level9"  },
      { nom: "➡ Level 10", scene: "Level10" },
      { nom: "➡ Level 11", scene: "Level11" },
      { nom: "➡ Level 12", scene: "Level12" }
    ];
    const col2W2 = [
      { nom: "➡ Level 13", scene: "Level13" },
      { nom: "➡ Level 14", scene: "Level14" },
      { nom: "➡ Level 15", scene: "Level15" },
      { nom: "➡ Level 16", scene: "Level16" }
    ];
    renderLevelList(this, col1W2, 200, 260, allW2);
    renderLevelList(this, col2W2, 550, 260, allW2);
  }
}


// =========================================================
//                       WORLD 3
// =========================================================
export class World3 extends Phaser.Scene {
  constructor() { super("World3"); }

  create() {
    this.add.text(400, 80, "World 3", { fontSize: "50px", color: "#ffffff" }).setOrigin(0.5);
    this.add.text(780, 20, `💰 ${playerCoins}`, {
      fontSize: "28px", color: "#ffff00"
    }).setOrigin(1, 0);

    const menuBtn = this.add.text(5, 5, "←", {
      fontSize: "24px", color: "#ffffff",
      backgroundColor: "#00BFFF", padding: { x: 7, y: 4 }
    }).setInteractive();
    menuBtn.on("pointerdown", () => {
      this.sound.play("menu", { volume: gameVolume });
      this.scene.start("MenuScene");
    });

    const prec = this.add.text(10, 280, "◀", {
      fontSize: "24px", color: "#ffffff",
      backgroundColor: "#00BFFF", padding: { x: 7, y: 4 }
    }).setInteractive();
    prec.on("pointerdown", () => {
      this.sound.play("menu", { volume: gameVolume });
      this.scene.start("World2");
    });

    // Level17 débloqué si Level16 terminé, puis déblocage 1 par 1
    const allW3 = ["Level16", "Level17", "Level18"];
    const col1W3 = [
      { nom: "➡ Level 17", scene: "Level17" }
    ];
    const col2W3 = [
      { nom: "➡ Level 18", scene: "Level18" }
    ];
    renderLevelList(this, col1W3, 200, 260, allW3);
    renderLevelList(this, col2W3, 550, 260, allW3);
  }
}
