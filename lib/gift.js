import { put } from './store.js';

// Codes cadeaux : une page offerte, sans paiement. Un code = une clé KV « gift:<CODE> » → { max, used, pages, createdAt }.
export const GIFT_INVALID_MSG = 'Ce code cadeau n’est pas valable ou a déjà été utilisé.';
const giftKey = (code) => `gift:${code}`;

export function normalizeGift(raw) {
  const code = String(raw || '').replace(/\s+/g, '').toUpperCase();
  return /^[A-Z0-9-]{8,40}$/.test(code) ? code : null;
}

// Code encore utilisable, ou null.
export async function findGift(env, raw) {
  const code = normalizeGift(raw);
  if (!code) return null;
  const gift = await env.PAGES_KV.get(giftKey(code), { type: 'json' });
  if (!gift || (gift.used || 0) >= (gift.max || 1)) return null;
  return { ...gift, code };
}

export async function useGift(env, { code, ...gift }, pageId) {
  await put(env, giftKey(code), JSON.stringify({ ...gift, used: (gift.used || 0) + 1, pages: [...(gift.pages || []), pageId] }));
}
