// Paramètres commerciaux et techniques. Le prix affiché dans les pages HTML doit correspondre (vérifié par les tests).
// Prix de base ; avec une option premium (vocal, carte de groupe, ouverture programmée) : PREMIUM_*.
import { BASE_CENTS, BASE_LABEL } from '../public/assets/js/pricing.js';
export { PREMIUM_CENTS, PREMIUM_LABEL, priceFor, premiumUsed } from '../public/assets/js/pricing.js';
export const PRICE_CENTS = BASE_CENTS;
export const PRICE_LABEL = BASE_LABEL;
export const PRODUCT_NAME = 'Page cadeau personnalisée — Une page pour toi';
export const SITE_NAME = 'Une page pour toi';

export const DRAFT_TTL_SECONDS = 48 * 3600; // brouillon envoyé mais non payé : effacé après 48 h
export const PUBLISHED_DAYS = 730; // page payée : hébergée 2 ans
export const REMOVED_TTL_SECONDS = 30 * 24 * 3600; // trace d'une page retirée (modération), sans contenu
export const REPORT_TTL_SECONDS = 365 * 24 * 3600;

export const MAX_PHOTOS = 10;
export const MAX_PHOTO_BYTES = 900 * 1024;
export const MAX_BODY_BYTES = 64 * 1024;

// Version des CGV acceptées (à changer à chaque modification des CGV).
export const TERMS_VERSION = '2026-12-24';
export const LOG_TTL_SECONDS = 365 * 24 * 3600; // données d'identification des créateurs (LCEN art. 6)
export const PROOF_TTL_SECONDS = 5 * 365 * 24 * 3600; // preuve de commande et de renonciation (prescription)

// Une page gratuite par personne ? (voir public/assets/js/launch.js). La variable d'environnement FREE_MODE sert aux tests.
import { FREE_MODE } from '../public/assets/js/launch.js';
export const freeMode = (env) => (env && env.FREE_MODE ? env.FREE_MODE === 'true' : FREE_MODE);
