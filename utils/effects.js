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
