import { MAX_BODY_BYTES, PUBLISHED_DAYS, TERMS_VERSION, freeLaunch } from '../../../lib/config.js';
import { randomId, randomToken, sha256Hex } from '../../../lib/crypto.js';
import { track } from '../../../lib/stats.js';
import { handle, json, error, readJson, paymentDisabled, PAYMENT_DISABLED_MSG } from '../../../lib/http.js';
import { logAction, newDraft, savePage } from '../../../lib/store.js';
import { findGift, useGift, GIFT_INVALID_MSG } from '../../../lib/gift.js';
import { validateContent, ValidationError } from '../../../lib/validate.js';

// Crée un brouillon juste avant le paiement (le contenu n'est public qu'une fois payé),
// ou publie directement la page si elle est offerte (offre de lancement ou code cadeau).
export const onRequestPost = handle(async ({ request, env }) => {
  const launch = freeLaunch(env);
  if (env.CREATE_LIMITER) {
    const { success } = await env.CREATE_LIMITER.limit({ key: request.headers.get('cf-connecting-ip') || 'local' });
    if (!success) return error('Trop de pages créées en peu de temps. Réessaie dans une minute.', 429);
  }
  const body = await readJson(request, MAX_BODY_BYTES);
  let gift = null;
  if (!launch && body.giftCode) {
    gift = await findGift(env, body.giftCode);
    if (!gift) return error(GIFT_INVALID_MSG, 403);
  }
  const free = launch || Boolean(gift);
  if (!free && paymentDisabled(env, request)) return error(PAYMENT_DISABLED_MSG, 503);
  if (!body.consent || body.consent.terms !== true || (!free && body.consent.waiver !== true)) {
    return error(free ? 'Tu dois accepter les conditions d’utilisation.' : 'Tu dois accepter les CGV et la renonciation au droit de rétractation.', 400);
  }
  let content;
  try {
    content = validateContent(body.content);
  } catch (e) {
    if (e instanceof ValidationError) return error(e.message, 422);
    throw e;
  }
  const id = randomId();
  const token = randomToken();
  const consent = { terms: true, waiver: !free, termsVersion: TERMS_VERSION, at: new Date().toISOString(), freeLaunch: launch };
  const page = newDraft(id, await sha256Hex(token), content, consent);
  if (free) {
    // Page offerte : publiée tout de suite, hébergée comme une page payée.
    page.status = 'paid';
    page.free = true;
    if (gift) page.gift = gift.code;
    page.paidAt = new Date().toISOString();
    page.expiresAt = Math.floor(Date.now() / 1000) + PUBLISHED_DAYS * 86400;
  }
  await savePage(env, page);
  if (gift) await useGift(env, gift, id);
  await logAction(env, request, id, free ? 'create-free' : 'create');
  await track(env, ['creations']);
  return json({ id, token, expiresAt: page.expiresAt, free }, 201);
});
