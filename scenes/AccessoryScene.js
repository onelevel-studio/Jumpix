// Boutique des visages et chapeaux
import { gameVolume, playerCoins, colorPlayer, face, hat,
         setPlayerCoins, setFace, setHat } from "../globals.js";
import { ACCESSORIES, EXCLUSIVES, attachCosmetics } from "../utils/cosmetics.js";
import { saveFields, loadPlayerData } from "../utils/db.js";
import { callWorker } from "../utils/worker.js";
import { showNotEnoughCoinsPopup } from "../utils/helpers.js";

export class AccessoryScene extends Phaser.Scene {
  constructor() { super("AccessoryScene"); }

  init(data) { this.playerData = data?.playerData ?? null; }

  async create() {
    if (!this.playerData) this.playerData = await loadPlayerData();
    const pd = this.playerData;
    const text = (x, y, label, size = 22, color = "#ffffff") =>
      this.add.text(x, y, label, { fontSize: `${size}px`, color });

    text(400, 35, "FACES & HATS", 36).setOrigin(0.5);
    text(780, 20, `💰 ${pd.playerCoins ?? playerCoins}`, 28, "#ffff00").setOrigin(1, 0);

    // Aperçu avec la couleur équipée
    const preview = this.add.rectangle(400, 160, 40, 40, colorPlayer).setScale(2);
    attachCosmetics(this, preview);

    const rows = { face: 0, hat: 0 };
    ACCESSORIES.forEach(item => {
      const x = item.type === "face" ? 60 : 450;
      const y = 225 + 42 * rows[item.type]++;
      const owned = !!pd.accessories?.[item.id];
      const equipped = (item.type === "face" ? face : hat) === item.id;
      text(x, y, item.label);
      text(x + 170, y, equipped ? "remove" : owned ? "select" : `Buy ${item.price} ⬡`, 22,
           equipped ? "#00FF66" : owned ? "#ffffff" : "#00FFFF")
        .setInteractive().on("pointerdown", () => this.choose(item, owned, equipped));
    });

    // Exclusivités : visibles seulement si on les possède
    EXCLUSIVES.filter(item => pd.accessories?.[item.id]).forEach((item, i) => {
      const equipped = (item.type === "face" ? face : hat) === item.id;
      text(60 + i * 250, 560, `★ ${item.label}`, 22, equipped ? "#00FF66" : "#FFD700")
        .setInteractive().on("pointerdown", () => this.choose(item, true, equipped));
    });

    text(10, 10, "←", 24).setBackgroundColor("#00BFFF").setPadding(7, 4)
      .setInteractive().on("pointerdown", () => {
        this.sound.play("menu", { volume: gameVolume });
        this.scene.start("ShopScene", { playerData: pd });
      });
  }

  async choose(item, owned, equipped) {
    if (this.buying) return;
    const pd = this.playerData;
    const fields = {};
    if (!owned) {
      const coins = pd.playerCoins ?? playerCoins;
      if (coins < item.price) return showNotEnoughCoinsPopup(this);
      this.buying = true;
      try {
        const result = await callWorker("achat", { article: `accessory:${item.id}` });
        pd.playerCoins = result.playerCoins;
        setPlayerCoins(pd.playerCoins);
        // copie : ne pas modifier l'objet partagé avec DEFAULTS
        pd.accessories = { ...pd.accessories, [item.id]: true };
      } catch (err) {
        console.warn("Purchase failed:", err);
        return;
      } finally {
        this.buying = false;
      }
      if (!this.scene.isActive()) return;
    }
    const value = equipped ? "none" : item.id;
    (item.type === "face" ? setFace : setHat)(value);
    pd[item.type] = fields[item.type] = value;

    // Sauvegarde en arrière-plan : l'écran ne reste pas bloqué hors ligne
    saveFields(fields).catch(err => console.warn("Save failed:", err));
    this.sound.play(owned ? "select" : "buy", { volume: gameVolume });
    this.scene.restart({ playerData: pd });
  }
}
