// Mode du site : true = une page gratuite par personne (dons facultatifs), false = pages payantes (Stripe).
// Partagé par le navigateur, la génération des pages (scripts/build.mjs) et le serveur (qui fait foi).
export const FREE_MODE = true;
export const DONATE_URL = 'https://ko-fi.com/matthieugth';
// Formulaire de don intégré (montants, message, bouton), affiché après la publication.
export const DONATE_PANEL = `${DONATE_URL}/?hidefeed=true&widget=true&embed=true&preview=true`;
