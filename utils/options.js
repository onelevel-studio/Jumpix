// Réglages propres à l'appareil (localStorage). Valeurs par défaut ci-dessous.
const DEFAULTS = { shake: true, parallax: true, cosmetics: true, mute: false };
export function getOpt(name) {
  const v = localStorage.getItem("jumpix_opt_" + name);
  return v === null ? DEFAULTS[name] : v === "1";
}
export function setOpt(name, value) {
  localStorage.setItem("jumpix_opt_" + name, value ? "1" : "0");
}
