import { gameVolume, colorPlayer } from "../globals.js";
import { callWorker } from "../utils/worker.js";

// Mêmes récompenses que dans pass.js (Worker) : à modifier aux deux endroits
const rewardLabel = n => n === 20 ? "🏆 🎟️3" : n % 5 === 0 ? "🎟️2" : ["💰50", "💎10", "🎟️1"][n % 3];

export class PassScene extends Phaser.Scene {
  constructor() { super("PassScene"); }

  async create() {
    this.add.graphics().fillGradientStyle(0x0b1d3a, 0x0b1d3a, 0x2b5c8a, 0x2b5c8a, 1)
      .fillRect(0, 0, 800, 600);
    for (let i = 0; i < 50; i++) { // neige
      const flake = this.add.circle(Phaser.Math.Between(0, 800), -10,
        Phaser.Math.Between(1, 3), 0xffffff, 0.6).setDepth(5);
      this.tweens.add({ targets: flake, y: 610, repeat: -1,
        duration: Phaser.Math.Between(5000, 11000), delay: Phaser.Math.Between(0, 8000) });
    }
    this.label(28, 26, "←", 24).setBackgroundColor("#00BFFF").setPadding(7, 4)
      .setInteractive().on("pointerdown", () => this.go("MenuScene"));
    const status = this.label(400, 300, "Loading...");
    let d;
    try { d = await callWorker("passe", {}); }
    catch (err) { console.warn(err); }
    if (!this.scene.isActive() || !status.active) return;
    if (!d?.active) return status.setText(d ? "No season right now" : "Could not load the pass");
    status.destroy();

    const tier = Math.min(d.tiers, Math.floor(d.xp / d.tierXp));
    const part = tier === d.tiers ? 0 : (d.xp % d.tierXp) / d.tierXp;
    const days = Math.ceil((d.end - Date.now()) / 86400000);
    this.label(400, 34, d.name, 38, "#FFD700");
    this.label(400, 76, `Tier ${tier}/${d.tiers}  •  ${d.xp % d.tierXp} / ${d.tierXp} XP  •  ${days} day(s) left`, 18);
    this.drawRoad(d.tiers, tier, part);

    const btn = this.label(400, 570, `📜 Daily quests  ${d.quests.filter(q => q.done).length}/${d.quests.length}`, 24)
      .setBackgroundColor("#c0392b").setPadding(18, 8).setInteractive({ useHandCursor: true });
    btn.on("pointerdown", () => this.showQuests(d.quests));
  }

  label(x, y, str, size = 22, color = "#ffffff") {
    return this.add.text(x, y, str, { fontSize: `${size}px`, color, fontStyle: "bold" }).setOrigin(0.5);
  }

  go(key) {
    this.sound.play("menu", { volume: gameVolume });
    this.scene.start(key);
  }

  drawRoad(tiers, tier, part) {
    // Route en serpent : départ puis 4 rangées de 5 paliers
    const points = [{ x: 45, y: 140 }], nodes = [points[0]];
    for (let row = 0; row < tiers / 5; row++) {
      const y = 140 + row * 115, dir = row % 2 ? -1 : 1;
      for (let i = 0; i < 5; i++) {
        const p = { x: 400 + dir * (i - 2) * 140, y };
        points.push(p); nodes.push(p);
      }
      if (row < tiers / 5 - 1) points.push({ x: 400 + dir * 350, y: y + 57 });
    }
    const g = this.add.graphics();
    const stroke = (list, width, color) => {
      g.lineStyle(width, color).strokePoints(list);
      g.fillStyle(color);
      list.forEach(p => g.fillCircle(p.x, p.y, width / 2));
    };
    const from = nodes[tier], next = nodes[tier + 1] || from;
    const here = { x: from.x + (next.x - from.x) * part, y: from.y + (next.y - from.y) * part };
    // en bout de rangée, on avance dans le virage
    const turn = tier < tiers && next.y !== from.y && points[points.indexOf(from) + 1];
    if (turn) {
      const a = part < 0.5 ? from : turn, b = part < 0.5 ? turn : next, t = (part * 2) % 1;
      here.x = a.x + (b.x - a.x) * t; here.y = a.y + (b.y - a.y) * t;
    }
    const done = points.slice(0, points.indexOf(from) + 1);
    if (turn && part >= 0.5) done.push(turn);
    done.push(here);

    stroke(points, 30, 0xffffff);  // bords enneigés
    stroke(points, 22, 0x4a4a5e);  // route
    stroke(done, 12, 0xffc93c);    // chemin parcouru

    for (let n = 1; n <= tiers; n++) {
      const { x, y } = nodes[n], ok = n <= tier;
      g.fillStyle(0xffffff).fillCircle(x, y, 22);
      g.fillStyle(ok ? 0x27ae60 : n === tiers ? 0xc0392b : 0x2c3e66).fillCircle(x, y, 18);
      this.label(x, y, ok ? "✔" : `${n}`, 17);
      this.label(x, y + 36, rewardLabel(n), 15, ok ? "#9dffb0" : "#ffffff");
    }
    const player = this.add.container(here.x, here.y - 30, [
      this.add.rectangle(0, 0, 24, 24, colorPlayer).setStrokeStyle(2, 0xffffff)
    ]).setDepth(4);
    this.tweens.add({ targets: player, y: player.y - 10, yoyo: true, repeat: -1,
      duration: 450, ease: "Sine.easeOut" });
  }

  showQuests(quests) {
    this.sound.play("select", { volume: gameVolume });
    const panel = this.add.container(0, 0).setDepth(10);
    const shade = this.add.rectangle(400, 300, 800, 600, 0x000000, 0.75).setInteractive();
    const g = this.add.graphics()
      .fillStyle(0x14213d).fillRoundedRect(110, 60, 580, 480, 20)
      .lineStyle(4, 0xffd700).strokeRoundedRect(110, 60, 580, 480, 20);
    panel.add([shade, g, this.label(400, 100, "DAILY QUESTS", 30, "#FFD700")]);
    quests.forEach((q, i) => {
      const y = 140 + i * 74;
      g.fillStyle(q.done ? 0x1e5b3a : 0x24345c).fillRoundedRect(135, y, 530, 62, 12);
      g.fillStyle(0x000000, 0.4).fillRoundedRect(155, y + 39, 380, 12, 6);
      if (q.value > 0)
        g.fillStyle(q.done ? 0x2ecc71 : 0xffc93c)
         .fillRoundedRect(155, y + 39, Math.max(12, 380 * q.value / q.goal), 12, 6);
      panel.add([
        this.label(155, y + 20, q.label, 19).setOrigin(0, 0.5),
        this.label(590, y + 21, q.done ? "✔" : "+100 XP", q.done ? 28 : 18, q.done ? "#9dffb0" : "#FFD700"),
        this.label(590, y + 45, `${q.value}/${q.goal}`, 15)
      ]);
    });
    const close = this.label(400, 525, "Close", 20).setBackgroundColor("#c0392b")
      .setPadding(20, 6).setInteractive({ useHandCursor: true });
    close.on("pointerdown", () => {
      this.sound.play("menu", { volume: gameVolume });
      panel.destroy();
    });
    panel.add(close);
  }
}
