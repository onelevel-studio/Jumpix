// Visages et chapeaux : un dessin posé PAR-DESSUS le carré.
// La texture, la couleur et la hitbox 40x40 du joueur ne changent pas.
import { face, hat } from "../globals.js";

export const ACCESSORIES = [
  { id: "happy",  type: "face", label: "Happy",      price: 100 },
  { id: "sleepy", type: "face", label: "Sleepy",     price: 150 },
  { id: "angry",  type: "face", label: "Angry",      price: 200 },
  { id: "shades", type: "face", label: "Sunglasses", price: 300 },
  { id: "cap",    type: "hat",  label: "Cap",        price: 250 },
  { id: "santa",  type: "hat",  label: "Santa hat",  price: 400 },
  { id: "crown",  type: "hat",  label: "Crown",      price: 1000 }
];

// Dessine autour de (0,0) = centre du carré
export function drawCosmetics(g, faceId, hatId) {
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

  if (hatId === "cap") {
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
