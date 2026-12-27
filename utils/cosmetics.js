// Visages et chapeaux : un dessin posé PAR-DESSUS le carré.
// La texture, la couleur et la hitbox 40x40 du joueur ne changent pas.
import { face, hat } from "../globals.js";

export const ACCESSORIES = [
  { id: "happy",  type: "face", label: "Happy",      price: 100 },
  { id: "sleepy", type: "face", label: "Sleepy",     price: 150 },
  { id: "angry",  type: "face", label: "Angry",      price: 200 },
  { id: "shades", type: "face", label: "Sunglasses", price: 300 },
  { id: "wink",      type: "face", label: "Wink",       price: 200 },
  { id: "surprised", type: "face", label: "Surprised",  price: 250 },
  { id: "cyclops",   type: "face", label: "Cyclops",    price: 500 },
  { id: "love",      type: "face", label: "In love",    price: 700 },
  { id: "party",     type: "hat",  label: "Party hat",  price: 300 },
  { id: "tophat",    type: "hat",  label: "Top hat",    price: 600 },
  { id: "horns",     type: "hat",  label: "Horns",      price: 800 },
  { id: "halo",      type: "hat",  label: "Halo",       price: 1500 },
  { id: "cap",    type: "hat",  label: "Cap",        price: 250 },
  { id: "santa",  type: "hat",  label: "Santa hat",  price: 400 },
  { id: "crown",  type: "hat",  label: "Crown",      price: 1000 }
];

// Cosmétiques de saison : jamais en vente, jamais dans les coffres.
// Exemple : { id: "wizard", type: "hat", label: "Wizard hat" }
// puis ajouter son dessin dans drawCosmetics().
export const EXCLUSIVES = [
  { id: "reindeer", type: "hat", label: "Reindeer antlers" } // Noël
];

// Dessine autour de (0,0) = centre du carré
export function drawCosmetics(g, faceId, hatId) {
  if (hatId === "reindeer") {
    [-1, 1].forEach(s => { // gauche puis droite
      g.lineStyle(4, 0x8b5a2b)
       .lineBetween(s * 8, -20, s * 13, -30).lineBetween(s * 13, -30, s * 17, -41)
       .lineBetween(s * 13, -30, s * 23, -33).lineBetween(s * 16, -37, s * 9, -43);
      g.fillStyle(0x8b5a2b).fillCircle(s * 13, -30, 2).fillCircle(s * 16, -37, 2);
      g.fillStyle(0xe8c9a0).fillCircle(s * 17, -41, 2).fillCircle(s * 23, -33, 2)
       .fillCircle(s * 9, -43, 2);
    });
  }
  const eyes = () => {
    g.fillStyle(0xffffff).fillCircle(-8, -4, 5).fillCircle(8, -4, 5);
    g.fillStyle(0x000000).fillCircle(-7, -4, 2.5).fillCircle(9, -4, 2.5);
  };
  if (faceId === "happy") {
    eyes();
    g.lineStyle(3, 0xffffff).beginPath().arc(0, 3, 8, 0.3, Math.PI - 0.3).strokePath();
  } else if (faceId === "sleepy") {
    g.lineStyle(3, 0xffffff).lineBetween(-13, -4, -4, -4).lineBetween(4, -4, 13, -4);
    g.fillStyle(0xffffff).fillCircle(0, 8, 3);
  } else if (faceId === "angry") {
    eyes();
    g.lineStyle(3, 0xffffff).lineBetween(-14, -13, -3, -8).lineBetween(14, -13, 3, -8)
     .lineBetween(-6, 10, 6, 10);
  } else if (faceId === "shades") {
    g.fillStyle(0x111111).fillRect(-16, -10, 13, 9).fillRect(3, -10, 13, 9).fillRect(-18, -10, 36, 3);
    g.lineStyle(2, 0xffffff).strokeRect(-16, -10, 13, 9).strokeRect(3, -10, 13, 9)
     .lineBetween(-5, 9, 7, 7);
  }

  if (faceId === "wink") {
    g.fillStyle(0xffffff).fillCircle(-8, -4, 5);
    g.fillStyle(0x000000).fillCircle(-7, -4, 2.5);
    g.lineStyle(3, 0xffffff).lineBetween(4, -4, 13, -4).lineBetween(-7, 8, 0, 11).lineBetween(0, 11, 9, 6);
  } else if (faceId === "surprised") {
    eyes();
    g.lineStyle(3, 0xffffff).strokeCircle(0, 9, 5);
  } else if (faceId === "cyclops") {
    g.fillStyle(0xffffff).fillCircle(0, -4, 10);
    g.fillStyle(0x000000).fillCircle(1, -4, 5);
    g.lineStyle(3, 0xffffff).lineBetween(-7, 11, 7, 11);
  } else if (faceId === "love") {
    [-9, 9].forEach(x => g.fillStyle(0xff2d6f).fillCircle(x - 3, -6, 4).fillCircle(x + 3, -6, 4)
      .fillTriangle(x - 7, -5, x + 7, -5, x, 3));
    g.lineStyle(3, 0xffffff).beginPath().arc(0, 5, 6, 0.3, Math.PI - 0.3).strokePath();
  }

  if (hatId === "party") {
    g.fillStyle(0xff4d9d).fillTriangle(-12, -20, 12, -20, 0, -43);
    g.fillStyle(0xffd700).fillRect(-7, -30, 14, 4).fillCircle(0, -43, 4);
  } else if (hatId === "tophat") {
    g.fillStyle(0x151515).fillRect(-12, -42, 24, 21).fillRect(-20, -24, 40, 5);
    g.fillStyle(0xd62828).fillRect(-12, -29, 24, 5);
  } else if (hatId === "horns") {
    g.fillStyle(0xb00020).fillTriangle(-19, -19, -7, -19, -18, -36)
     .fillTriangle(19, -19, 7, -19, 18, -36);
  } else if (hatId === "halo") {
    g.lineStyle(5, 0xffe066).strokeEllipse(0, -31, 30, 9);
  } else if (hatId === "cap") {
    g.fillStyle(0x1e66d0).fillRect(-16, -30, 32, 11).fillRect(8, -23, 20, 4);
  } else if (hatId === "santa") {
    g.fillStyle(0xd62828).fillTriangle(-18, -21, 18, -21, 12, -42);
    g.fillStyle(0xffffff).fillRect(-20, -24, 40, 7).fillCircle(12, -42, 5);
  } else if (hatId === "crown") {
    g.fillStyle(0xffd700).fillRect(-16, -27, 32, 8)
     .fillTriangle(-16, -27, -16, -37, -6, -27)
     .fillTriangle(-9, -27, 0, -39, 9, -27)
     .fillTriangle(6, -27, 16, -37, 16, -27);
  }
}

// Fait suivre au dessin la position, la rotation, la taille et la transparence du sprite
export function attachCosmetics(scene, sprite, faceId = face, hatId = hat) {
  const g = scene.add.graphics();
  drawCosmetics(g, faceId, hatId);
  const follow = () => {
    g.setPosition(sprite.x, sprite.y).setAngle(sprite.angle)
     .setScale(sprite.scaleX, sprite.scaleY).setAlpha(sprite.alpha);
  };
  follow();
  scene.events.on("postupdate", follow);
  scene.events.once("shutdown", () => scene.events.off("postupdate", follow));
  return g;
}
