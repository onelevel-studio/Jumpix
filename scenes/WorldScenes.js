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
      .setInteractive();
    this.titre = titre;

    let dernierClic = -Infinity;
    let doubleClicA = null;

    titre.on("pointerdown", pointer => {
      if (!pointer.leftButtonDown()) return;
      const now = pointer.downTime;
      console.log("clic sur le titre", now, doubleClicA);

      // Étape 2 : le clic simple après le double clic
      if (doubleClicA !== null) {
        const delai = now - doubleClicA;
        doubleClicA = null;
        if (delai <= 300) return;
        if (delai <= 2000) {
          this._easterEgg();
          return;
        }
      }

      // Étape 1 : le double clic
      if (now - dernierClic <= 300) {
        doubleClicA = now;
        dernierClic = -Infinity;
      } else {
        dernierClic = now;
      }
    });

    this.add.text(780, 20, `💰 ${playerCoins}`, {
      fontSize: "28px", color: "#ffff00"
    }).setOrigin(1, 0);

    // ── Bouton menu ──
    const menuBtn = this.add.text(5, 5, "←", {
      fontSize: "24px", color: "#ffffff",
      backgroundColor: "#00BFFF", padding: { x: 7, y: 4 }
    }).setInteractive();
    menuBtn.on("pointerdown", () => {
      this.sound.play("menu", { volume: gameVolume });
      this.scene.start("MenuScene");
    });

    // ── Bouton monde suivant (débloqué si Level8 terminé) ──
    const w2Unlocked = !!completedLevels["Level8"];
    const next = this.add.text(700, 280, "▶", {
      fontSize: "24px",
      color: w2Unlocked ? "#ffffff" : "#888888",
      backgroundColor: w2Unlocked ? "#00BFFF" : "#444444",
      padding: { x: 7, y: 4 }
    });
    if (w2Unlocked) {
      next.setInteractive();
      next.on("pointerdown", () => {
        this.sound.play("menu", { volume: gameVolume });
        this.scene.start("World2");
      });
    }

    // ── Niveaux ──
    const col1 = [
      { nom: "➡ Level 1", scene: "Level1" }, { nom: "➡ Level 2", scene: "Level2" },
      { nom: "➡ Level 3", scene: "Level3" }, { nom: "➡ Level 4", scene: "Level4" }
    ];
    const col2 = [
      { nom: "➡ Level 5", scene: "Level5" }, { nom: "➡ Level 6", scene: "Level6" },
      { nom: "➡ Level 7", scene: "Level7" }, { nom: "➡ Level 8", scene: "Level8" }
    ];

    const allW1 = ["Level1","Level2","Level3","Level4","Level5","Level6","Level7","Level8"];

    renderLevelList(this, col1, 200, 260, allW1);
    renderLevelList(this, col2, 550, 260, allW1);
  }

  // ── Easter egg : World Abby + bichon ──
  _easterEgg() {
    this.titre.setText("World Abby");

    // Évite d'empiler plusieurs chiens
    if (this.chien?.active) return;

    const g = this.add.graphics().setPosition(65, this.scale.height - 65);
    this.chien = g;

    // Oreilles
    g.fillStyle(0xE4E0DA);
    g.fillCircle(-34, 0, 17);
    g.fillCircle(-36, 16, 14);
    g.fillCircle(34, 0, 17);
    g.fillCircle(36, 16, 14);

    // Tête toute frisée
    g.fillStyle(0xFFFFFF);
    g.fillCircle(0, 0, 33);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.fillCircle(Math.cos(a) * 28, Math.sin(a) * 28, 12);
    }

    // Museau
    g.fillStyle(0xF3F0EB);
    g.fillEllipse(0, 15, 34, 24);

    // Yeux et reflets
    g.fillStyle(0x111111);
    g.fillCircle(-13, -5, 5);
    g.fillCircle(13, -5, 5);
    g.fillStyle(0xFFFFFF);
    g.fillCircle(-11, -7, 1.5);
    g.fillCircle(15, -7, 1.5);

    // Langue, truffe et bouche
    g.fillStyle(0xFF8FA3);
    g.fillEllipse(0, 25, 10, 12);
    g.fillStyle(0x111111);
    g.fillEllipse(0, 10, 13, 9);
    g.lineStyle(2, 0x111111);
    g.lineBetween(0, 13, 0, 20);
    g.lineBetween(0, 20, -7, 18);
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
    // Remise à zéro du bouvier à chaque entrée dans la scène
    this.bouvier = null;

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

    // ── Easter egg : taper "acacia" ──
    let saisie = "";
    this.input.keyboard.on("keydown", event => {
      if (event.key.length !== 1) return;

      saisie = (saisie + event.key.toLowerCase()).slice(-6);

      if (saisie === "acacia") {
        saisie = "";
        this._easterEggAcacia();
      }
    });
  }

  // ── Easter egg : bouvier bernois qui traverse l'écran ──
  _easterEggAcacia() {
    if (this.bouvier?.active) return; // un seul chien à la fois

    const { width, height } = this.scale;
    const NOIR = 0x1c1c1c, FEU = 0xc46a22, BLANC = 0xffffff;

    // Pattes (pivot à la hanche)
    const pattes = [-40, -25, 30, 45].map(x => this._patte(x, 12));

    // Queue
    const queue = this.add.graphics();
    queue.fillStyle(NOIR);
    queue.fillCircle(-62, -10, 14);
    queue.fillCircle(-74, -22, 12);
    queue.fillCircle(-82, -34, 10);
    queue.fillStyle(BLANC);
    queue.fillCircle(-86, -43, 7);

    // Corps et tête (le chien regarde vers la droite)
    const g = this.add.graphics();
    g.fillStyle(NOIR);
    g.fillEllipse(0, 0, 130, 65);
    g.fillStyle(BLANC);
    g.fillEllipse(48, 8, 32, 44);      // poitrail
    g.fillStyle(NOIR);
    g.fillCircle(68, -30, 28);         // tête
    g.fillStyle(FEU);
    g.fillEllipse(82, -18, 30, 24);    // joue
    g.fillCircle(80, -43, 5);          // sourcil
    g.fillStyle(BLANC);
    g.fillEllipse(94, -20, 28, 20);    // museau
    g.fillTriangle(78, -56, 92, -24, 84, -22); // liste blanche
    g.fillStyle(NOIR);
    g.fillCircle(107, -25, 6);         // truffe
    g.fillCircle(80, -34, 4);          // œil
    g.fillEllipse(55, -32, 20, 36);    // oreille
    g.fillStyle(0xff8fa3);
    g.fillEllipse(96, -6, 9, 15);      // langue

    this.bouvier = this.add.container(-130, height - 70,
      [pattes[0], pattes[2], queue, g, pattes[1], pattes[3]]).setDepth(10);

    // Course des pattes
    pattes.forEach((p, i) => {
      p.angle = i % 2 ? 35 : -35;
      this.tweens.add({ targets: p, angle: -p.angle, duration: 140, yoyo: true, repeat: -1 });
    });

    // Petits bonds
    this.tweens.add({ targets: this.bouvier, y: height - 82, duration: 140, yoyo: true, repeat: -1 });

    // Traversée de l'écran
    this.tweens.add({
      targets: this.bouvier,
      x: width + 130,
      duration: 3500,
      onComplete: () => {
        this.tweens.killTweensOf([this.bouvier, ...pattes]);
        this.bouvier.destroy();
      }
    });
  }

  _patte(x, y) {
    const g = this.add.graphics().setPosition(x, y);
    g.fillStyle(0x1c1c1c);
    g.fillRoundedRect(-7, 0, 14, 26, 6);
    g.fillStyle(0xc46a22);
    g.fillRect(-6, 22, 12, 14);
    g.fillStyle(0xffffff);
    g.fillEllipse(2, 39, 18, 11);
    return g;
  }
}
