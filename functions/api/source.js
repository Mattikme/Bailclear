import { error, handle } from '../../lib/http.js';
import { track } from '../../lib/stats.js';
import { SOURCES } from '../../public/assets/js/occasions.js';

// « Comment as-tu connu le site ? » : ajoute 1 au total de la réponse choisie. Rien d'autre n'est conservé.
export const onRequestPost = handle(async ({ request, env }) => {
  if (env.CREATE_LIMITER) {
    const { success } = await env.CREATE_LIMITER.limit({ key: `source:${request.headers.get('cf-connecting-ip') || 'local'}` });
    if (!success) return error('Trop d’essais. Réessaie dans une minute.', 429);
  }
  const source = (await request.json().catch(() => null))?.source;
  if (!SOURCES.some(([id]) => id === source)) return error('Réponse inconnue.', 400);
  await track(env, [`src:${source}`]);
  return new Response(null, { status: 204 });
});
