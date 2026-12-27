import { gameVolume } from "../globals.js";
import { callWorker } from "../utils/worker.js";

export class TitlesScene extends Phaser.Scene {
  constructor() { super("TitlesScene"); }

  create() {
    const text = (x, y, label, size = 24, color = "#ffffff") =>
      this.add.text(x, y, label, { fontSize: `${size}px`, color }).setOrigin(0.5);
    text(25, 22, "←").setBackgroundColor("#00BFFF").setPadding(7, 4)
      .setInteractive().on("pointerdown", () => {
        this.sound.play("menu", { volume: gameVolume });
        this.scene.start("MenuScene");
      });
    text(400, 50, "MY TITLES", 40);
    const status = text(400, 300, "Loading...");
    let rows = [], busy = false;

    const load = async body => {
      if (busy) return;
      busy = true;
      try {
        const d = await callWorker("titres", body);
        if (!status.active || !this.scene.isActive()) return;
        rows.forEach(r => r.destroy());
        status.setText(d.titles.length ? "" : "No title yet");
        rows = (d.titles.length ? ["", ...d.titles] : []).map((t, i) => {
          const on = t === d.title;
          return text(400, 110 + i * 38, `${on ? "✔ " : ""}${t || "No title"}`, 24,
            on ? "#00FF66" : "#FFD700")
            .setInteractive().on("pointerdown", () => {
              this.sound.play("select", { volume: gameVolume });
              load({ title: t });
            });
        });
      } catch (err) {
        console.warn(err);
        if (status.active) status.setText("Could not load your titles");
      } finally { busy = false; }
    };
    load({});
  }
}
