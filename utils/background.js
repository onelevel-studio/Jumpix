import { getOpt } from "./options.js";
// Fonds en parallaxe, dessinés en code (depth négatif : toujours derrière le niveau)
function mountain(g, x, peak, half, color, snow) {
  g.fillStyle(color).fillTriangle(x - half, 600, x, peak, x + half, 600);
  if (snow) {
    const k = 0.28, y = peak + (600 - peak) * k;
    g.fillStyle(0xffffff).fillTriangle(x - half * k, y, x, peak, x + half * k, y);
  }
}

export function createParallax(scene, world) {
  if (!getOpt("parallax")) return;
  if (!["World1", "World2", "World3"].includes(world)) return; // éditeur : pas de fond
  const fire = world === "World3", snow = world === "World2";
  const sky = fire ? 0x4a3f4f : snow ? 0xb9d3ea : 0xadd8e6;
  scene.add.rectangle(400, 300, 800, 600, sky).setDepth(-10);

  const layers = []; // [dessin, force de la parallaxe]
  const layer = (depth, factor) => {
    const g = scene.add.graphics().setDepth(depth);
    layers.push([g, factor]);
    return g;
  };

  if (!fire) {
    const far = layer(-9, 0.02), near = layer(-7, 0.06);
    [[80, 260], [340, 210], [600, 280], [820, 230]].forEach(([x, y]) =>
      mountain(far, x, y, 220, snow ? 0x8fa6c4 : 0x8bb0c9, snow));
    [[0, 420], [230, 370], [500, 440], [760, 380]].forEach(([x, y]) =>
      mountain(near, x, y, 200, snow ? 0x6c829f : 0x6a9c78, snow));
  } else {
    const volcano = layer(-9, 0.02);
    volcano.fillStyle(0x2b2028).fillPoints(
      [{ x: 130, y: 600 }, { x: 350, y: 250 }, { x: 450, y: 250 }, { x: 670, y: 600 }], true);
    volcano.fillStyle(0xff6a00).fillEllipse(400, 250, 100, 16)
      .fillTriangle(365, 252, 385, 252, 355, 370).fillTriangle(420, 252, 440, 252, 455, 330);
    const near = layer(-6, 0.06);
    [[20, 430], [780, 450]].forEach(([x, y]) => mountain(near, x, y, 210, 0x1d161d));

    // Éruption : petites braises et bouffées de fumée
    scene.time.addEvent({ delay: 130, loop: true, callback: () => {
      const e = scene.add.circle(400, 248, Phaser.Math.Between(3, 6), 0xff8c1a, 0.8).setDepth(-8);
      const t = Phaser.Math.Between(600, 900);
      scene.tweens.add({ targets: e, x: 400 + Phaser.Math.Between(-190, 190), duration: t * 2 });
      scene.tweens.add({
        targets: e, y: Phaser.Math.Between(90, 190), duration: t, ease: "Quad.easeOut",
        yoyo: true, onComplete: () => e.destroy()
      });
    } });
    scene.time.addEvent({ delay: 700, loop: true, callback: () => {
      const s = scene.add.circle(400, 235, 18, 0x8a8088, 0.6).setDepth(-8);
      scene.tweens.add({
        targets: s, x: 400 + Phaser.Math.Between(40, 220), y: -40, scale: 3.5, alpha: 0,
        duration: 6000, onComplete: () => s.destroy()
      });
    } });
  }

  // Nuages (ou nuages de fumée) à des vitesses différentes
  const clouds = [[100, 90, 1], [360, 170, 0.6], [620, 60, 0.8], [780, 220, 0.5]].map(([x, y, s]) => {
    const g = scene.add.graphics().setDepth(-8).setPosition(x, y).setScale(s);
    g.fillStyle(fire ? 0x6e6470 : 0xffffff, fire ? 0.7 : 0.85)
      .fillCircle(-35, 8, 24).fillCircle(0, -6, 36).fillCircle(38, 8, 26).fillRect(-35, 8, 73, 24);
    return g;
  });

  const update = (time, delta) => {
    clouds.forEach(c => {
      c.x += c.scaleX * delta * 0.015;
      if (c.x > 880) c.x = -80;
    });
    const offset = (scene.player?.active ? scene.player.x : 400) - 400;
    layers.forEach(([g, f]) => { g.x = -offset * f; });
  };
  scene.events.on("update", update);
  scene.events.once("shutdown", () => scene.events.off("update", update));
}
