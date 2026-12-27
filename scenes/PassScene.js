import { gameVolume } from "../globals.js";
import { callWorker } from "../utils/worker.js";

export class PassScene extends Phaser.Scene {
  constructor() { super("PassScene"); }

  async create() {
    const text = (x, y, label, size = 22, color = "#ffffff") =>
      this.add.text(x, y, label, { fontSize: `${size}px`, color }).setOrigin(0.5);
    text(25, 22, "←", 24).setBackgroundColor("#00BFFF").setPadding(7, 4)
      .setInteractive().on("pointerdown", () => {
        this.sound.play("menu", { volume: gameVolume });
        this.scene.start("MenuScene");
      });
    const status = text(400, 300, "Loading...");
    let d;
    try { d = await callWorker("passe", {}); }
    catch (err) { console.warn(err); }
    if (!this.scene.isActive() || !status.active) return;
    if (!d?.active) return status.setText(d ? "No season right now" : "Could not load the pass");
    status.destroy();

    const tier = Math.min(d.tiers, Math.floor(d.xp / d.tierXp));
    const days = Math.ceil((d.end - Date.now()) / 86400000);
    text(400, 50, d.name, 40);
    text(400, 95, `${days} day(s) left`);
    text(400, 150, `Tier ${tier} / ${d.tiers}`, 30, "#ffff00");
    this.add.rectangle(200, 190, 400, 20, 0x000000, 0.4).setOrigin(0, 0.5);
    const ratio = tier === d.tiers ? 1 : (d.xp % d.tierXp) / d.tierXp;
    this.add.rectangle(200, 190, 400 * ratio, 20, 0x00ff66).setOrigin(0, 0.5);
    text(400, 220, `${d.xp} XP`, 18);
    text(400, 270, "DAILY QUESTS", 26);
    d.quests.forEach((q, i) => text(400, 315 + i * 40,
      `${q.done ? "✔" : `${q.value}/${q.goal}`}  ${q.label}  +100 XP`, 20,
      q.done ? "#00FF66" : "#ffffff"));
    if (d.titles.length) text(400, 545, `Titles: ${d.titles.join(", ")}`, 20, "#FFD700");
  }
}
