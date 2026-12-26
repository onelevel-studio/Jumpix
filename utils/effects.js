// Petites animations visuelles (aucune physique, se détruisent seules)
export function burst(scene, x, y, color, count = 16, dist = 80, depth = 5) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const d = dist * Phaser.Math.FloatBetween(0.5, 1);
    const bit = scene.add.rectangle(x, y, 9, 9, color).setDepth(depth);
    scene.tweens.add({
      targets: bit, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d,
      alpha: 0, angle: 180, scale: 0.3,
      duration: 450, ease: "Cubic.easeOut", onComplete: () => bit.destroy()
    });
  }
}

export function dust(scene, x, y) {
  [-1, -0.5, 0.5, 1].forEach(dir => {
    const puff = scene.add.circle(x + dir * 14, y, 6, 0xffffff, 0.8);
    scene.tweens.add({
      targets: puff, x: puff.x + dir * 26, y: y - 8, alpha: 0, scale: 0.3,
      duration: 350, onComplete: () => puff.destroy()
    });
  });
}

export function ring(scene, x, y) {
  const r = scene.add.ellipse(x, y, 30, 10).setStrokeStyle(3, 0xffffff);
  scene.tweens.add({
    targets: r, scale: 2.5, alpha: 0, duration: 300, onComplete: () => r.destroy()
  });
}

export function confetti(scene) {
  const colors = [0xff4d6d, 0xffd700, 0x00ff99, 0x00bfff, 0xaa66cc];
  for (let i = 0; i < 70; i++) {
    const c = scene.add.rectangle(Phaser.Math.Between(0, scene.scale.width), -20,
      8, 14, Phaser.Utils.Array.GetRandom(colors)).setDepth(22).setScrollFactor(0);
    scene.tweens.add({
      targets: c, y: scene.scale.height + 20, x: c.x + Phaser.Math.Between(-80, 80),
      angle: Phaser.Math.Between(-540, 540), delay: Phaser.Math.Between(0, 600),
      duration: Phaser.Math.Between(1400, 2400), onComplete: () => c.destroy()
    });
  }
}

// ── Effets achetables (rar : 0 commun … 4 mythique) ─────────
export const EFFECTS = [
  { id: "sparks",   type: "trail",   label: "Sparks trail",  price: 20,  rar: 1 },
  { id: "snow",     type: "trail",   label: "Snow trail",    price: 30,  rar: 1 },
  { id: "flames",   type: "trail",   label: "Flame trail",   price: 60,  rar: 2 },
  { id: "rainbow",  type: "trail",   label: "Rainbow trail", price: 120, rar: 4 },
  { id: "confetti", type: "deathFx", label: "Confetti death", price: 25, rar: 1 },
  { id: "ghost",    type: "deathFx", label: "Ghost death",   price: 50,  rar: 2 },
  { id: "firework", type: "deathFx", label: "Firework death", price: 90, rar: 3 }
];
const TRAILS = {
  sparks: [0xffe14d], snow: [0xffffff], flames: [0xff4500, 0xff8c00, 0xffd000],
  rainbow: [0xff4d6d, 0xffd700, 0x00ff99, 0x00bfff, 0xaa66cc]
};

export function attachTrail(scene, sprite, id) {
  if (!TRAILS[id]) return;
  let lastX = sprite.x, lastY = sprite.y;
  scene.time.addEvent({ delay: 45, loop: true, callback: () => {
    if (!sprite.active || sprite.alpha === 0) return;
    const moved = Math.abs(sprite.x - lastX) + Math.abs(sprite.y - lastY) > 3;
    lastX = sprite.x; lastY = sprite.y;
    if (!moved) return;
    const p = scene.add.rectangle(sprite.x + Phaser.Math.Between(-12, 12),
      sprite.y + Phaser.Math.Between(-4, 18), 7, 7, Phaser.Utils.Array.GetRandom(TRAILS[id]));
    scene.tweens.add({
      targets: p, alpha: 0, scale: 0.2, angle: 180, y: p.y + (id === "flames" ? -22 : 10),
      duration: 450, onComplete: () => p.destroy()
    });
  } });
}

export function deathEffect(scene, x, y, color, id) {
  if (id === "confetti") {
    TRAILS.rainbow.forEach((c, i) => burst(scene, x, y, c, 8, 60 + i * 20));
  } else if (id === "firework") {
    [0, 120, 240].forEach((delay, i) => scene.time.delayedCall(delay,
      () => burst(scene, x + (i - 1) * 45, y - i * 35, TRAILS.rainbow[i], 18, 80)));
  } else {
    burst(scene, x, y, color, 24, 110);
    if (id === "ghost") {
      const g = scene.add.text(x, y, "👻", { fontSize: "44px" }).setOrigin(0.5);
      scene.tweens.add({ targets: g, y: y - 110, alpha: 0, duration: 450, onComplete: () => g.destroy() });
    }
  }
}
