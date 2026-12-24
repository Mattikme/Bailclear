import { error, handle, json } from '../../lib/http.js';
import { findGift, GIFT_INVALID_MSG } from '../../lib/gift.js';

// Vérifie un code cadeau sans le consommer (il ne l'est qu'à la publication).
export const onRequestGet = handle(async ({ request, env }) => {
  if (env.UPLOAD_LIMITER) {
    const { success } = await env.UPLOAD_LIMITER.limit({ key: `gift:${request.headers.get('cf-connecting-ip') || 'local'}` });
    if (!success) return error('Trop d’essais. Réessaie dans une minute.', 429);
  }
  const gift = await findGift(env, new URL(request.url).searchParams.get('code'));
  return gift ? json({ valid: true, code: gift.code }) : error(GIFT_INVALID_MSG, 404);
});
