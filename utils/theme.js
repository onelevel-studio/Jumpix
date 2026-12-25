// Habillage commun des menus : fond, police, panneaux
export const MENU_SCENES = ["LoadingScene", "MenuScene", "ShopScene", "AccessoryScene", "EffectsScene", "ChestScene",
  "World1", "World2", "World3", "SettingsScene", "CreditsScene", "Stats",
  "ObjectivesScene", "LeaderboardScene"];
const FONT = "Fredoka, 'Trebuchet MS', sans-serif";
const PANELS = [0x222222, 0x1a1a2e, 0x1a1a2a];

function background(scene) {
  scene.add.graphics().setDepth(-20)
    .fillGradientStyle(0x2b1e5c, 0x2b1e5c, 0x0f4c75, 0x0f4c75, 1).fillRect(0, 0, 800, 600);
  const colors = [0xaa66cc, 0x40e0d0, 0xffa500, 0xff6fae, 0x73be73];
  for (let i = 0; i < 14; i++) {
    const s = Phaser.Math.Between(14, 44);
    const q = scene.add.rectangle(Phaser.Math.Between(0, 800), 640, s, s,
      colors[i % colors.length], 0.18).setDepth(-19);
    scene.tweens.add({
      targets: q, y: -50, angle: Phaser.Math.Between(-360, 360), repeat: -1,
      duration: Phaser.Math.Between(9000, 18000), delay: -Phaser.Math.Between(0, 9000)
    });
    q.y = Phaser.Math.Between(0, 600);
  }
}

// Appliqué aussi aux fenêtres ouvertes plus tard
function restyle(o, done) {
  if (o.list) o.list.forEach(c => restyle(c, done));
  if (done.has(o)) return;
  done.add(o);
  if (o.type === "Text") {
    o.setFontFamily(FONT);
    o.setShadow(0, 2, "rgba(0,0,0,0.45)", 3);
    if (["#888888", "#666666", "#888", "#666"].includes(o.style.color)) o.setColor("#b8c4e0");
  } else if (o.type === "Rectangle") {
    if (o.width >= 800 && o.height >= 600 && o.fillAlpha === 1) o.setVisible(false); // ancien fond uni
    else if (PANELS.includes(o.fillColor) && o.width > 200) {
      o.setFillStyle(0x1b1f4a, 0.96).setStrokeStyle(3, 0x40e0d0);
    }
  }
}

export function applyTheme(game) {
  game.events.once("ready", () => MENU_SCENES.forEach(key => {
    const scene = game.scene.getScene(key);
    scene.events.on("create", () => {
      background(scene);
      const done = new WeakSet();
      const update = () => scene.children.list.forEach(o => restyle(o, done));
      update();
      scene.events.on("postupdate", update);
      scene.events.once("shutdown", () => scene.events.off("postupdate", update));
    });
  }));
}
