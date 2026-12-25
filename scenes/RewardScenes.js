// Boutique d'effets (gemmes) et coffres (tickets)
import { SHOP_PAGES, gameVolume, colorPlayer, trail, deathFx, setTrail, setDeathFx, setPlayerCoins } from "../globals.js";
import { EFFECTS, attachTrail, deathEffect, burst, confetti } from "../utils/effects.js";
import { ACCESSORIES } from "../utils/cosmetics.js";
import { loadPlayerData, saveFields } from "../utils/db.js";

const RARITIES = [
  { name: "COMMON",    color: 0x9aa0a6, coins: 30,  gems: 2,  item: 0.1 },
  { name: "RARE",      color: 0x2f80ed, coins: 70,  gems: 5,  item: 0.15 },
  { name: "EPIC",      color: 0x9b51e0, coins: 150, gems: 12, item: 0.3 },
  { name: "MYTHIC",    color: 0xf2b705, coins: 350, gems: 30, item: 0.45 },
  { name: "LEGENDARY", color: 0xe5383b, coins: 800, gems: 75, item: 0.6 }
];
const UPGRADE = [0.5, 0.35, 0.25, 0.15]; // chance de monter, selon la rareté actuelle

class RewardScene extends Phaser.Scene {
  init(data) { this.playerData = data?.playerData ?? null; }

  async create() {
    this.playerData ??= await loadPlayerData();
    this.busy = false;
    this.button(40, 35, "←", () => this.scene.start("ShopScene", { playerData: this.playerData }));
    this.wallet = this.label(785, 25, "", 22).setOrigin(1, 0);
    this.refresh();
    this.build();
  }

  refresh() {
    const d = this.playerData;
    this.wallet.setText(`💰 ${d.playerCoins ?? 0}   💎 ${d.gems ?? 0}   🎟️ ${d.tickets ?? 0}`);
  }
  label(x, y, text, size = 22, color = "#ffffff") {
    return this.add.text(x, y, text, { fontSize: `${size}px`, color, align: "center" });
  }
  button(x, y, text, action, color = "#1f6fb2") {
    return this.label(x, y, text).setOrigin(0.5).setBackgroundColor(color).setPadding(12, 8)
      .setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        this.sound.play("menu", { volume: gameVolume });
        action();
      });
  }
  save(fields) {
    saveFields(fields).catch(err => console.warn("Save failed:", err));
  }
}

export class EffectsScene extends RewardScene {
  constructor() { super("EffectsScene"); }

  build() {
    this.label(400, 75, "EFFECTS", 34).setOrigin(0.5);

    // Aperçu animé de la traînée et de l'effet de mort équipés
    const sq = this.add.rectangle(250, 135, 30, 30, colorPlayer);
    this.tweens.add({ targets: sq, x: 550, duration: 1200, yoyo: true, repeat: -1 });
    attachTrail(this, sq, trail);
    this.time.addEvent({ delay: 2400, loop: true,
      callback: () => deathEffect(this, sq.x, sq.y, colorPlayer, deathFx) });

    EFFECTS.forEach((item, i) => {
      const y = 215 + i * 52;
      const owned = !!this.playerData.accessories?.[item.id];
      const equipped = (item.type === "trail" ? trail : deathFx) === item.id;
      this.label(160, y, item.label).setOrigin(0, 0.5);
      this.button(580, y, equipped ? "remove" : owned ? "select" : `${item.price} 💎`,
        () => this.choose(item, owned, equipped), equipped ? "#2e8b57" : "#1f6fb2");
    });
  }

  choose(item, owned, equipped) {
    const d = this.playerData, fields = {};
    if (!owned) {
      if ((d.gems ?? 0) < item.price) return this.button(400, 575, "Not enough gems 💎", () => {}, "#8a3344");
      d.gems -= item.price;
      d.accessories = { ...d.accessories, [item.id]: true };
      fields.gems = d.gems;
      fields[`accessories.${item.id}`] = true;
    }
    const value = equipped ? "none" : item.id;
    (item.type === "trail" ? setTrail : setDeathFx)(value);
    d[item.type] = fields[item.type] = value;
    this.save(fields);
    this.scene.restart({ playerData: d });
  }
}

export class ChestScene extends RewardScene {
  constructor() { super("ChestScene"); }

  build() {
    this.view = this.add.container(0, 0);
    this.showOffers();
  }

  showOffers() {
    this.busy = false;
    this.view.removeAll(true);
    this.view.add(this.label(400, 90, "CHESTS", 34).setOrigin(0.5));
    [[220, "Classic chest", "Starts Common\nCan reach Legendary", 1, 0, 0x2f80ed],
     [580, "Premium chest", "Epic, Mythic or\nLegendary for sure", 5, 2, 0x9b51e0]
    ].forEach(([x, title, help, cost, start, color]) => {
      this.view.add([
        this.add.rectangle(x, 320, 300, 320, 0x11143a, 0.9).setStrokeStyle(3, color),
        this.label(x, 200, title, 26).setOrigin(0.5),
        this.add.rectangle(x, 290, 110, 75, color).setStrokeStyle(5, 0xffd700),
        this.label(x, 375, help, 17, "#b8c4e0").setOrigin(0.5),
        this.button(x, 440, `Open · ${cost} 🎟️`, () => this.buy(cost, start))
      ]);
    });
  }

  // Le résultat est tiré et enregistré AVANT l'animation :
  // quitter ou recharger ne permet ni de retirer au sort ni de perdre le lot.
  buy(cost, start) {
    const d = this.playerData;
    if (this.busy) return;
    if ((d.tickets ?? 0) < cost) {
      this.view.add(this.label(400, 530, "Not enough tickets 🎟️", 22, "#ff8a8a").setOrigin(0.5));
      return;
    }
    this.busy = true;

    const steps = [start];
    for (let i = 0, r = start; i < 4; i++) {
      if (r < 4 && Math.random() < UPGRADE[r]) r++;
      steps.push(r);
    }
    const r = steps[4], info = RARITIES[r];
    const colors = SHOP_PAGES.flat().filter(c => c.price > 0 && !d.skins?.[c.key])
      .map(c => ({ skin: c.key, label: `${c.label} color`,
        rar: c.price <= 150 ? 0 : c.price <= 400 ? 1 : c.price <= 800 ? 2 : c.price <= 1200 ? 3 : 4 }));
    const items = [...ACCESSORIES.map(a => ({ ...a, rar: Math.min(4, Math.floor(a.price / 250)) })), ...EFFECTS]
      .filter(a => !d.accessories?.[a.id]);
    let pool = [...items, ...colors].filter(a => a.rar <= r);
    const best = Math.max(...pool.map(a => a.rar)); // le plus rare que ce coffre permet
    pool = pool.filter(a => a.rar === best);

    d.tickets -= cost;
    const fields = { tickets: d.tickets };
    let reward;
    if (pool.length && Math.random() < info.item) {
      const item = Phaser.Utils.Array.GetRandom(pool);
      if (item.skin) {
        d.skins = { ...d.skins, [item.skin]: true };
        fields[`skins.${item.skin}`] = true;
      } else {
        d.accessories = { ...d.accessories, [item.id]: true };
        fields[`accessories.${item.id}`] = true;
      }
      reward = `New cosmetic:\n${item.label}!`;
    } else if (Math.random() < 0.5) {
      d.gems = (d.gems ?? 0) + info.gems;
      fields.gems = d.gems;
      reward = `+${info.gems} 💎`;
    } else {
      d.playerCoins = (d.playerCoins ?? 0) + info.coins;
      setPlayerCoins(d.playerCoins);
      fields.playerCoins = d.playerCoins;
      reward = `+${info.coins} 💰`;
    }
    this.save(fields);
    this.animate(steps, reward);
  }

  animate(steps, reward) {
    this.view.removeAll(true);
    let tap = 0;
    const title = this.label(400, 130, "", 40).setOrigin(0.5);
    const chest = this.add.rectangle(400, 310, 180, 130, 0).setStrokeStyle(8, 0xffd700)
      .setInteractive({ useHandCursor: true });
    const hint = this.label(400, 450, "", 20, "#b8c4e0").setOrigin(0.5);
    this.view.add([title, chest, hint]);
    const paint = () => {
      const info = RARITIES[steps[tap]];
      chest.setFillStyle(info.color);
      title.setText(info.name);
      hint.setText(tap < 4 ? `Tap to upgrade (${4 - tap} left)` : "Tap to open!");
    };
    paint();
    chest.on("pointerdown", () => {
      if (tap < 4) {
        const up = steps[tap + 1] > steps[tap];
        tap++;
        paint();
        this.sound.play(up ? "victory" : "select", { volume: gameVolume });
        if (up) burst(this, 400, 310, RARITIES[steps[tap]].color, 30, 200);
        this.tweens.add({ targets: chest, scale: up ? 1.3 : 1.08, angle: up ? 6 : 3, duration: 90, yoyo: true });
        return;
      }
      chest.destroy();
      confetti(this);
      this.sound.play("buy", { volume: gameVolume });
      hint.setText("");
      this.view.add([
        this.label(400, 300, reward, 40).setOrigin(0.5),
        this.button(400, 450, "Continue", () => this.showOffers())
      ]);
      this.refresh();
    });
  }
}
