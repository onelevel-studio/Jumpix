// Paramètres rangés par onglets. Les fenêtres de connexion, d'inscription et de
// reset sont héritées de l'ancienne scène (OtherScenes.js).
import { SettingsScene as OldSettings, isBadPseudo } from "./OtherScenes.js";
import { gameVolume, keyboardLayout, setGameVolume, setKeyboardLayout, applyPlayerData } from "../globals.js";
import { save, getPseudo, updateLeaderboardPseudo, DEFAULTS } from "../utils/db.js";
import { getCurrentUser, logout } from "../utils/firebase.js";
import { getOpt, setOpt } from "../utils/options.js";

const TABS = ["Sound", "Display", "Controls", "Account", "About"];
const TUTO = "jumpix_doubleJumpTutorialSeen";

export class SettingsScene extends OldSettings {
  create() {
    this.tab = 0;
    this.content = null;
    this.add.text(400, 45, "SETTINGS", { fontSize: "36px", fontStyle: "bold" }).setOrigin(0.5);
    this.button(40, 35, "←", () => this.scene.start("MenuScene"));
    this.tabs = TABS.map((name, i) =>
      this.button(96 + i * 152, 110, name, () => { this.tab = i; this.render(); }));
    this.add.rectangle(400, 355, 640, 410, 0x11143a, 0.85).setStrokeStyle(2, 0x40e0d0);
    this.render();
  }

  button(x, y, label, action, color = "#1f6fb2") {
    const b = this.add.text(x, y, label, {
      fontSize: "20px", color: "#ffffff", backgroundColor: color, padding: { x: 14, y: 9 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    b.on("pointerdown", () => {
      this.sound.play("menu", { volume: gameVolume });
      action();
    });
    return b;
  }

  // Une ligne : titre et explication à gauche, bouton à droite
  row(i, title, help, label, action, color) {
    const y = 200 + i * 85;
    this.content.add([
      this.add.text(110, y - 22, title, { fontSize: "22px", fontStyle: "bold" }),
      this.add.text(110, y + 8, help, { fontSize: "15px", color: "#b8c4e0" }),
      this.button(620, y, label, action, color)
    ]);
  }

  toggle(i, title, help, on, flip) {
    this.row(i, title, help, on ? "ON" : "OFF", () => { flip(!on); this.render(); },
      on ? "#2e8b57" : "#8a3344");
  }

  render() {
    this.content?.destroy();
    this.content = this.add.container(0, 0);
    this.tabs.forEach((t, i) => t.setBackgroundColor(i === this.tab ? "#d94f8c" : "#2a2f6b"));
    [this.tabSound, this.tabDisplay, this.tabControls, this.tabAccount, this.tabAbout][this.tab].call(this);
  }

  // Appelé par les anciennes fenêtres après une connexion
  _buildAccountBlock() { this.render(); }

  tabSound() {
    this.toggle(0, "Sound", "Music and effects", !getOpt("mute"), on => {
      setOpt("mute", !on);
      this.sound.mute = !on;
    });
    const change = step => {
      const v = Phaser.Math.Clamp(Math.round((gameVolume + step) * 10) / 10, 0, 1);
      setGameVolume(v);
      this.sound.volume = v;
      save.volume(v)?.catch(console.warn);
      this.render();
    };
    this.content.add([
      this.add.text(110, 263, "Volume", { fontSize: "22px", fontStyle: "bold" }),
      this.button(470, 285, " − ", () => change(-0.1)),
      this.add.text(545, 285, `${Math.round(gameVolume * 100)}%`, { fontSize: "22px" }).setOrigin(0.5),
      this.button(620, 285, " + ", () => change(0.1))
    ]);
  }

  tabDisplay() {
    this.toggle(0, "Screen shake", "When you die or stomp someone", getOpt("shake"), v => setOpt("shake", v));
    this.toggle(1, "Backgrounds", "Parallax scenery in the levels", getOpt("parallax"), v => setOpt("parallax", v));
    this.toggle(3, "Faces and hats in game", "Still shown in the shop and leaderboard",
      getOpt("cosmetics"), v => setOpt("cosmetics", v));
    if (this.scale.fullscreen.available) {
      this.row(2, "Full screen", "Press Esc to leave", "⛶", () => this.scale.toggleFullscreen());
    }
  }

  tabControls() {
    this.row(0, "Keyboard layout", "Arrow keys always work", keyboardLayout.toUpperCase(), () => {
      const next = keyboardLayout === "zqsd" ? "wasd" : "zqsd";
      setKeyboardLayout(next);
      save.keyboard(next)?.catch(console.warn);
      this.render();
    });
    this.toggle(1, "Double jump tutorial", "Shown on Level 1",
      localStorage.getItem(TUTO) !== "true",
      on => on ? localStorage.removeItem(TUTO) : localStorage.setItem(TUTO, "true"));
  }

  tabAccount() {
    const user = getCurrentUser();
    const member = user && !user.isAnonymous;
    if (member) {
      this.row(0, getPseudo() || "Player", "Progress saved to the cloud", "Log out", async () => {
        await logout();
        applyPlayerData(DEFAULTS);
        this.render();
      });
    } else {
      this.row(0, "Log in", "I already have an account", "Log in", () => this._showLoginPopup());
      this.row(1, "Create an account", "Play on several devices", "Sign up",
        () => user ? this._showLinkAccountPopup() : this._showRegisterPopup(), "#2e8b57");
    }
    if (user) {
      this.row(2, "Leaderboard name", getPseudo() || "Player", "Change", () => this.renamePlayer());
      this.row(3, "Reset progress", "This cannot be undone", "Reset", () => this._showResetConfirm(), "#b93030");
    }
  }

  async renamePlayer() {
    const name = window.prompt("New leaderboard name (2-20 characters)", getPseudo() || "")?.trim();
    if (!name || name === getPseudo()) return;
    if (name.length < 2 || name.length > 20 || isBadPseudo(name)) return window.alert("This name is not allowed.");
    try {
      await save.pseudo(name);
      if (getCurrentUser()?.isAnonymous) localStorage.setItem("jumpix_pseudo", name);
      await updateLeaderboardPseudo(name);
      this.render();
    } catch (e) {
      console.warn(e);
      window.alert("Something went wrong. Please try again.");
    }
  }

  tabAbout() {
    this.row(0, "Credits", "Who made the game", "View", () => this.scene.start("CreditsScene"));
    this.row(1, "Studio website", "onelevel-studio.github.io", "Open",
      () => window.open("https://onelevel-studio.github.io/", "_blank"));
  }
}
