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
