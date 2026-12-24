// Génère les pages HTML statiques de public/ à partir de site.config.json et des occasions.
// Usage : npm run build
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { OCCASIONS } from '../public/assets/js/occasions.js';
import { PRICE_LABEL, PREMIUM_LABEL, PUBLISHED_DAYS, TERMS_VERSION, SITE_NAME } from '../lib/config.js';
import { DONATE_URL, FREE_MODE } from '../public/assets/js/launch.js';
import { GUIDES } from './guides.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
const cfg = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8'));
const SITE = cfg.siteUrl.replace(/\/$/, '');
const YEARS = Math.round(PUBLISHED_DAYS / 365);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const missing = [];
const fill = (value, label) => {
  if (value && String(value).trim()) return esc(value);
  missing.push(label);
  return `<span class="todo">[À compléter : ${esc(label)}]</span>`;
};
const email = cfg.contactEmail ? `<a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a>` : fill('', 'e-mail de contact');

function layout({ title, description, path, body, scripts = '', noindex = false, jsonld = null, ogType = 'website' }) {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title.replace(' — ', ' | '))}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${path}">`}
<meta property="og:title" content="${esc(title.replace(' — ', ' | '))}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${SITE_NAME}">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/assets/og-surprise.png">
<meta property="og:locale" content="fr_FR">
<meta name="theme-color" content="#d63c72">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/css/site.css">
<script type="module" src="/assets/js/launch-banner.js"></script>
<script type="module" src="/assets/js/stats.js"></script>
${(Array.isArray(jsonld) ? jsonld : jsonld ? [jsonld] : []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
${scripts}
</head>
<body>
<header class="site-header"><div class="wrap">
  <a class="logo" href="/"><img src="/favicon.svg" alt="" width="28" height="28">${SITE_NAME}</a>
  <nav class="nav" aria-label="Navigation principale">
    <a href="/#occasions">Occasions</a>
    <a href="/#prix">Prix</a>
    <a class="nav-ideas" href="/idees">Idées<span class="hide-xs"> cadeaux</span></a>
    <a href="/#faq">FAQ</a>
    <a class="btn small" href="/creer">Créer ma page</a>
  </nav>
</div></header>
${body}
<footer class="site-footer"><div class="wrap">
  <nav class="footer-links" aria-label="Occasions et idées">
    ${OCCASIONS.map((o) => `<a href="/${o.id}">${esc(o.label.replace(/ \(.*\)$/, ''))}</a>`).join('\n    ')}
    <a href="/idees">Idées et modèles de textes</a>
  </nav>
  <span>© ${new Date().getFullYear()} ${SITE_NAME}. Fait en France.</span>
  <nav aria-label="Liens légaux">
    <a href="/contact">Contact</a>
    <a href="/mentions-legales">Mentions légales</a>
    <a href="/cgv">CGV</a>
    <a href="/confidentialite">Confidentialité</a>
    <a href="/regles-de-contenu">Règles de contenu &amp; signalement</a>
  </nav>
</div></footer>
</body>
</html>
`;
}

const generalFaq = [
  ['Comment la personne reçoit-elle sa page ?', 'Après la publication, tu obtiens un lien et un QR code. Envoie le lien par message, ou imprime la carte avec le QR code fournie (format A6) : il suffit de la scanner avec l’appareil photo d’un téléphone.'],
  ['Combien de temps la page reste-t-elle en ligne ?', `${YEARS} ans à compter de la publication. Tu peux la modifier gratuitement pendant toute cette durée, ou la supprimer quand tu veux.`],
  ['Qui peut voir la page ?', 'Uniquement les personnes qui ont le lien. La page n’est pas référencée sur Google et son adresse est impossible à deviner. Tu peux en plus ajouter une question secrète à l’ouverture.'],
  ['Faut-il créer un compte ?', 'Non. Tu crées ta page, tu publies, c’est en ligne. Un lien de modification secret te permet de revenir la modifier.'],
  ['Quelles photos puis-je ajouter ?', 'Jusqu’à 10 photos (JPEG, PNG, ou photos d’iPhone depuis un iPhone). Elles sont allégées dans ton navigateur et leurs données de localisation sont supprimées avant l’envoi.'],
  ['Et la musique ?', 'Colle un lien YouTube ou Spotify : la chanson se lance quand la personne appuie sur « Écouter ». YouTube joue le morceau en entier ; Spotify ne joue qu’un extrait de 30 secondes si la personne n’a pas de compte Spotify connecté.'],
  ['Je peux voir le résultat avant de publier ?', 'Oui, l’aperçu se met à jour en direct pendant que tu écris. Tu ne publies que lorsque tu es satisfait(e).'],
  FREE_MODE ? ['C’est vraiment gratuit ?', 'Oui : une page par personne, toutes options comprises, sans carte bancaire ni abonnement. Si le site te plaît, tu peux faire un don sur Ko-fi : c’est facultatif, et ta page reste la même avec ou sans don.'] : ['Comment se passe le paiement ?', `Par carte bancaire, Apple Pay ou Google Pay via Stripe, une plateforme de paiement sécurisée. ${PRICE_LABEL} la page, ou ${PREMIUM_LABEL} avec une option premium (message vocal, carte de groupe, ouverture programmée), une seule fois, sans abonnement.`],
];

function faqHtml(items) {
  return `<div class="faq">${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
}
function faqLd(items) {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
}

const occasionGrid = `<div class="occasions">${OCCASIONS.map((o) => `<a class="occasion-link" href="/${o.id}">${esc(o.label)}</a>`).join('')}</div>`;

const priceBox = `<div class="price-box">
  <div class="amount">${FREE_MODE ? 'Gratuit' : PRICE_LABEL}</div>
  <div>${FREE_MODE ? 'une page par personne, toutes options comprises' : 'une seule fois, sans abonnement'}</div>
  <ul>
    <li>Ta page en ligne ${YEARS} ans</li>
    <li>Lien privé, QR code et carte à imprimer</li>
    <li>Modifications illimitées</li>
    <li>Sans publicité, sans compte</li>
  </ul><br>
  <a class="btn" href="/creer">Créer ma page</a>
  <p class="price-note">${FREE_MODE ? `Sans carte bancaire. Si le site te plaît, tu peux <a href="${DONATE_URL}" target="_blank" rel="noopener noreferrer">faire un don sur Ko-fi</a>.` : 'Aperçu gratuit avant de payer. Satisfait ou remboursé pendant 14 jours.<br>TVA non applicable, art. 293 B du CGI.'}</p>
</div>`;

const steps = `<div class="grid3">
  <div class="card"><span class="step-n">1</span><h3>Tu écris</h3><p>Choisis l’occasion, écris ta lettre, ajoute tes photos, vos souvenirs et votre chanson. L’aperçu se met à jour en direct.</p></div>
  <div class="card"><span class="step-n">2</span><h3>Tu publies</h3><p>${FREE_MODE ? 'C’est gratuit.' : `Paiement sécurisé de ${PRICE_LABEL}.`} Ta page est en ligne immédiatement, avec son lien secret et son QR code.</p></div>
  <div class="card"><span class="step-n">3</span><h3>Tu offres</h3><p>Envoie le lien ou imprime la carte QR code. La personne ouvre l’enveloppe… et découvre ta surprise.</p></div>
</div>`;

const howVideo = `<div class="how">
  <figure class="how-video">
    <div class="phone video-phone"><video data-autoplay src="/assets/video/demo-creation.mp4" poster="/assets/video/demo-poster.jpg" muted loop playsinline preload="none" aria-label="Démonstration : création d’une page puis ouverture par la personne qui la reçoit"></video></div>
    <figcaption>La création d’une page, en 36 secondes</figcaption>
  </figure>
  <div class="how-steps">${steps}</div>
</div>`;

const features = `<ul class="features">
  <li>Une enveloppe animée à l’ouverture</li>
  <li>Ta lettre, mise en page comme une vraie lettre</li>
  <li>Jusqu’à 10 photos avec légendes</li>
  <li>Une frise de vos souvenirs</li>
  <li>Des cartes à retourner (« ce que j’aime chez toi »)</li>
  <li>Un compteur de jours (« ensemble depuis 1 248 jours »)</li>
  <li>Votre chanson (YouTube ou Spotify)</li>
  <li>Une question secrète facultative pour ouvrir la page</li>
  <li>8 thèmes de couleurs</li>
  <li>Pensée d’abord pour le téléphone</li>
</ul>`;

const ORG_LD = { '@context': 'https://schema.org', '@type': 'Organization', '@id': `${SITE}/#org`, name: SITE_NAME, url: `${SITE}/`, logo: `${SITE}/apple-touch-icon.png`, email: cfg.contactEmail || undefined };
const SITE_LD = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE}/#site`, name: SITE_NAME, url: `${SITE}/`, inLanguage: 'fr-FR', publisher: { '@id': `${SITE}/#org` } };
function productLd(name, description, path) {
  return {
    '@context': 'https://schema.org', '@type': 'Product', name, description, image: `${SITE}/assets/og-surprise.png`, url: `${SITE}${path}`,
    brand: { '@type': 'Brand', name: SITE_NAME },
    offers: FREE_MODE ? { '@type': 'Offer', priceCurrency: 'EUR', price: '0', availability: 'https://schema.org/InStock' } : { '@type': 'AggregateOffer', priceCurrency: 'EUR', lowPrice: PRICE_LABEL.replace(/[^\d,]/g, '').replace(',', '.'), highPrice: PREMIUM_LABEL.replace(/[^\d,]/g, '').replace(',', '.'), offerCount: 2, availability: 'https://schema.org/InStock' },
  };
}
function crumbsLd(items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })) };
}
function crumbsHtml(items) {
  return `<nav class="crumbs" aria-label="Fil d’Ariane">${items.map(([name, path], i) => (i < items.length - 1 ? `<a href="${path}">${esc(name)}</a> › ` : `<span aria-current="page">${esc(name)}</span>`)).join('')}</nav>`;
}
const frDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

const FOR_OCC = { 'saint-valentin': 'la Saint-Valentin', 'anniversaire-de-couple': 'votre anniversaire de couple', anniversaire: 'son anniversaire', 'fete-des-meres': 'la fête des mères', 'fete-des-peres': 'la fête des pères', 'fete-des-grands-meres': 'la fête des grands-mères', noel: 'Noël', demande: 'ta demande', remerciements: 'dire merci' };

// Dates des prochaines fêtes (à mettre à jour chaque année).
const WHEN = {
  'saint-valentin': 'La Saint-Valentin 2027 tombe le dimanche 14 février.',
  'fete-des-meres': 'En France, la fête des mères 2027 a lieu le dimanche 30 mai.',
  'fete-des-peres': 'En France, la fête des pères 2027 a lieu le dimanche 20 juin.',
  'fete-des-grands-meres': 'La fête des grands-mères 2027 a lieu le dimanche 7 mars.',
  noel: 'Noël 2026 tombe un vendredi : ta page peut s’ouvrir à minuit pile, le 25 décembre.',
};

// Liens marchands : recherche sur le site du marchand (pas de prix ni de photo copiés, conformément aux règles d'Amazon).
const AFF = cfg.affiliate || {};
function shopLinks(query) {
  const q = encodeURIComponent(query);
  const links = [{ name: 'Amazon', url: `https://www.amazon.fr/s?k=${q}${AFF.amazonTag ? `&tag=${encodeURIComponent(AFF.amazonTag)}` : ''}`, aff: Boolean(AFF.amazonTag) }];
  const awin = (mid, target) => (AFF.awinPublisherId && mid ? `https://www.awin1.com/cread.php?awinmid=${mid}&awinaffid=${AFF.awinPublisherId}&ued=${encodeURIComponent(target)}` : target);
  links.push({ name: 'Cdiscount', url: awin(AFF.awinCdiscountId, `https://www.cdiscount.com/search/10/${q.replace(/%20/g, "+")}.html`), aff: Boolean(AFF.awinPublisherId && AFF.awinCdiscountId) });
  links.push({ name: 'Fnac', url: awin(AFF.awinFnacId, `https://www.fnac.com/SearchResult/ResultList.aspx?Search=${q}`), aff: Boolean(AFF.awinPublisherId && AFF.awinFnacId) });
  return links;
}
const affActive = Boolean(AFF.amazonTag || AFF.awinPublisherId);
const AFF_NOTE = `Ces liens mènent vers des boutiques en ligne.${affActive ? ' Ce sont des liens affiliés : si tu achètes après avoir cliqué, nous touchons une petite commission, sans aucun surcoût pour toi.' : ''}${AFF.amazonTag ? ' En tant que Partenaire Amazon, nous réalisons un bénéfice sur les achats remplissant les conditions requises.' : ''} Les prix et disponibilités sont à vérifier sur le site du marchand.`;
function giftGrid(items) {
  return `<p class="aff-note">${esc(AFF_NOTE)}</p>
<div class="gift-grid">${items.map((g) => `<div class="gift-card">
  <div class="gift-pic" aria-hidden="true">${g.emoji}</div>
  <div class="gift-body"><span class="gift-budget">${esc(g.budget)}</span><h3>${esc(g.name)}</h3><p>${esc(g.why)}</p>
  <div class="gift-links">${shopLinks(g.query).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="${l.aff ? 'sponsored ' : ''}nofollow noopener">Voir sur ${l.name}</a>`).join('')}</div></div>
</div>`).join('')}</div>`;
}

// Cartes de guides réutilisées sur l'accueil, les pages occasions et /idees.
function guideCard(g) {
  const o = OCCASIONS.find((x) => x.id === g.occasion);
  return `<a class="guide-card" href="/idees/${g.slug}"><span class="guide-tag">${g.kind === 'cadeaux' ? 'Idées cadeaux' : 'Textes et messages'} · ${esc(o.label.replace(/ \(.*\)$/, ''))}</span><strong>${esc(g.title)}</strong><span class="guide-desc">${esc(g.description)}</span><span class="guide-more">Lire l’article</span></a>`;
}
function inspiration({ title = 'Besoin d’idées ?', sub = 'Pour choisir un cadeau ou trouver les bons mots : nos guides, avec des exemples concrets.', list = GUIDES.slice(0, 3) } = {}) {
  return `<section class="section inspiration"><div class="wrap">
  <h2>${title}</h2>
  <p class="sub">${sub}</p>
  <div class="insp-doors">
    <a class="insp-door" href="/idees#cadeaux"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg></span><strong>Je ne sais pas quoi offrir</strong><em>Idées cadeaux par occasion et par budget</em></a>
    <a class="insp-door" href="/idees#textes"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></span><strong>Je ne sais pas quoi écrire</strong><em>Lettres, messages et textes à reprendre</em></a>
  </div>
  <div class="guide-grid">${list.map(guideCard).join('')}</div>
  <p style="text-align:center;margin-top:20px"><a class="btn ghost" href="/idees">Toutes les idées</a></p>
</div></section>`;
}

function guideSection(sec) {
  return `<h2>${esc(sec.h2)}</h2>
${(sec.p || []).map((x) => `<p>${esc(x)}</p>`).join('\n')}
${sec.list ? `<ul>${sec.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
${sec.gifts ? giftGrid(sec.gifts) : ''}
${sec.quotes ? `<ul class="quotes">${sec.quotes.map((x) => `<li>« ${esc(x)} »</li>`).join('')}</ul>` : ''}`;
}

const pages = {};

for (const g of GUIDES) {
  const occ = OCCASIONS.find((o) => o.id === g.occasion);
  const path = `/idees/${g.slug}`;
  const crumbs = [['Accueil', '/'], ['Idées', '/idees'], [g.h1, path]];
  const related = GUIDES.filter((x) => x.slug !== g.slug).sort((a, b) => (b.occasion === g.occasion) - (a.occasion === g.occasion)).slice(0, 3);
  pages[`idees/${g.slug}.html`] = layout({
    title: `${g.title} — ${SITE_NAME}`, description: g.description, path, ogType: 'article',
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.description, inLanguage: 'fr-FR', datePublished: g.date, dateModified: g.date, mainEntityOfPage: `${SITE}${path}`, image: `${SITE}/assets/og-surprise.png`, author: { '@type': 'Organization', name: SITE_NAME, url: `${SITE}/` }, publisher: { '@id': `${SITE}/#org` } },
      crumbsLd(crumbs), ORG_LD,
    ],
    body: `<main class="wrap narrow prose article">
${crumbsHtml(crumbs)}
<article>
<h1>${esc(g.h1)}</h1>
<p class="meta">Mis à jour le ${frDate(g.date)}, rubrique ${esc(occ.label.replace(/ \(.*\)$/, ''))}</p>
<p class="lead">${esc(g.intro)}</p>
${g.sections.map(guideSection).join('\n')}
</article>
<aside class="cta-box">
  <p class="cta-title">Mets tes mots dans une page qui s’ouvre comme une enveloppe</p>
  <p>Lettre, photos, souvenirs, votre chanson et même un message vocal : une page secrète à offrir par lien ou QR code, prête en 10 minutes.</p>
  <p><a class="btn" href="/creer?occasion=${occ.id}">${esc(occ.cta || 'Créer ma page')}</a> <a class="btn ghost" href="/p/demo" target="_blank" rel="noopener">Voir un exemple</a></p>
</aside>
<h2>À lire aussi</h2>
<ul>${related.map((x) => `<li><a href="/idees/${x.slug}">${esc(x.title)}</a></li>`).join('')}</ul>
<p>Pour aller plus loin : <a href="/${occ.id}">notre page ${esc(occ.label)}</a>.</p>
</main>`,
  });
}

pages['idees.html'] = layout({
  title: `Idées de textes, messages et cadeaux — ${SITE_NAME}`,
  description: 'Lettres d’amour, textes pour la fête des mères, messages d’anniversaire, idées cadeaux de dernière minute : nos guides et modèles gratuits pour trouver les bons mots.',
  path: '/idees',
  jsonld: [crumbsLd([['Accueil', '/'], ['Idées', '/idees']]), ORG_LD],
  body: `<main class="wrap narrow prose">
${crumbsHtml([['Accueil', '/'], ['Idées', '/idees']])}
<h1>Idées de textes et de cadeaux</h1>
<p class="lead">Trouver les bons mots n’est pas toujours facile. Nos guides gratuits te donnent des méthodes simples et des exemples à adapter, pour une lettre, une carte ou une page cadeau.</p>
<div class="insp-doors">
  <a class="insp-door" href="#cadeaux"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg></span><strong>Je ne sais pas quoi offrir</strong><em>Idées cadeaux par occasion et par budget</em></a>
  <a class="insp-door" href="#textes"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></span><strong>Je ne sais pas quoi écrire</strong><em>Lettres, messages et textes à reprendre</em></a>
</div>
<h2 id="cadeaux">Idées cadeaux</h2>
<div class="guide-grid">${GUIDES.filter((g) => g.kind === 'cadeaux').map(guideCard).join('')}</div>
<h2 id="textes">Textes et messages</h2>
<div class="guide-grid">${GUIDES.filter((g) => g.kind === 'textes').map(guideCard).join('')}</div>
<div class="cta-box"><p class="cta-title">Et si ton cadeau, c’était tes mots ?</p><p>Réunis ta lettre, vos photos, vos souvenirs et votre chanson sur une page qui s’ouvre comme une enveloppe.</p><p><a class="btn" href="/creer">Créer ma page</a></p></div>
</main>`,
});

pages['index.html'] = layout({
  title: `Page cadeau personnalisée avec photos, lettre et musique — ${SITE_NAME}`,
  description: `Crée une page web unique pour la personne que tu aimes : lettre, photos, souvenirs et chanson, à offrir par lien ou QR code. Saint-Valentin, anniversaire, fête des mères… ${FREE_MODE ? 'Gratuit' : PRICE_LABEL}.`,
  path: '/',
  jsonld: [faqLd(generalFaq), ORG_LD, SITE_LD, productLd(`Page cadeau personnalisée — ${SITE_NAME}`, 'Page web personnalisée à offrir : lettre, photos, souvenirs, musique, message vocal. Par lien ou QR code.', '/')],
  scripts: '<script type="module" src="/assets/js/season.js"></script><script type="module" src="/assets/js/video.js"></script>',
  body: `<main>
<div class="wrap"><p class="season" id="season" hidden></p></div>
<section class="wrap hero">
  <div>
    <h1>Offre une page rien qu’à elle. Ou à lui.</h1>
    <p class="lead">Ta lettre, vos photos, vos souvenirs et votre chanson, réunis sur une page secrète qui s’ouvre comme une enveloppe. À offrir par lien ou par QR code.</p>
    <div class="cta"><a class="btn" href="/creer">Créer ma page</a><a class="btn ghost" href="/p/demo" target="_blank" rel="noopener">Voir un exemple</a></div>
    <p class="price-note">${FREE_MODE ? 'Une page gratuite par personne, sans carte bancaire ni compte.' : `${PRICE_LABEL}, aperçu gratuit avant de payer, satisfait ou remboursé pendant 14 jours.`}</p>
  </div>
  <div class="phone"><iframe src="/p/demo" title="Exemple de page" loading="lazy"></iframe></div>
</section>
${inspiration({ list: [...GUIDES.filter((g) => g.kind === 'cadeaux'), ...GUIDES.filter((g) => g.kind === 'textes')].slice(0, 3) })}
<section class="section"><div class="wrap">
  <h2>Comment ça marche</h2>
  <p class="sub">Si tu sais écrire un message, tu sais créer ta page.</p>
  ${howVideo}
</div></section>
<section class="section" id="occasions"><div class="wrap">
  <h2>Pour toutes les occasions</h2>
  <p class="sub">Chaque occasion a ses textes, ses couleurs et ses idées pour t’aider à écrire.</p>
  ${occasionGrid}
</div></section>
<section class="section"><div class="wrap narrow">
  <h2>Ce qu’il y a dans ta page</h2>
  ${features}
</div></section>
<section class="section" id="prix"><div class="wrap">
  <h2>${FREE_MODE ? 'C’est gratuit' : 'Un prix simple'}</h2>
  <p class="sub">Un bouquet : environ 40 €, fané en une semaine. Ta page : ${FREE_MODE ? 'gratuite' : PRICE_LABEL}, en ligne ${YEARS} ans.</p>
  ${priceBox}
</div></section>
<section class="section" id="faq"><div class="wrap narrow">
  <h2>Questions fréquentes</h2>
  ${faqHtml(generalFaq)}
</div></section>
</main>`,
});

for (const o of OCCASIONS) {
  const faq = [...o.faq, ...generalFaq.slice(0, 5)];
  pages[`${o.id}.html`] = layout({
    title: o.seoTitle,
    description: o.lead.slice(0, 155),
    path: `/${o.id}`,
    jsonld: [faqLd(faq), crumbsLd([['Accueil', '/'], [o.label, `/${o.id}`]]), productLd(o.seoTitle, o.lead, `/${o.id}`), ORG_LD],
    scripts: '<script type="module" src="/assets/js/video.js"></script>',
    body: `<main>
<section class="wrap hero">
  <div>
    <p class="eyebrow" style="color:var(--accent);font-weight:600;margin:0 0 8px">${esc(o.label)}</p>
    <h1>${esc(o.h1)}</h1>
    <p class="lead">${esc(o.lead)}</p>
    <div class="cta"><a class="btn" href="/creer?occasion=${o.id}">${esc(o.cta || 'Créer ma page')}</a><a class="btn ghost" href="/p/demo" target="_blank" rel="noopener">Voir un exemple</a></div>
    <p class="price-note">${FREE_MODE ? 'Une page gratuite par personne, en ligne immédiatement.' : `${PRICE_LABEL}, aperçu gratuit avant de payer, en ligne immédiatement.`}</p>
  </div>
  <div class="phone"><iframe src="/p/demo" title="Exemple de page" loading="lazy"></iframe></div>
</section>
${inspiration({ title: `Des idées pour ${FOR_OCC[o.id] || 'ton cadeau'}`, list: [...GUIDES.filter((g) => g.occasion === o.id), ...GUIDES.filter((g) => g.occasion !== o.id && g.kind === 'cadeaux')].slice(0, 3) })}
<section class="section"><div class="wrap narrow">
  ${WHEN[o.id] ? `<p class="when-note">${esc(WHEN[o.id])}</p>` : ''}
  <h2>Nos conseils pour une page réussie</h2>
  <ul>${o.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
  <h2 style="margin-top:40px">Des idées pour commencer ta lettre</h2>
  <ul>${o.letterIdeas.map((t) => `<li><em>« ${esc(t)} »</em></li>`).join('')}</ul>
  <h2 style="margin-top:40px">Des idées pour « ${esc(o.reasonsTitle)} »</h2>
  <ul>${o.reasonIdeas.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
  ${GUIDES.some((g) => g.occasion === o.id) ? `<h2 style="margin-top:40px">Nos guides</h2><ul>${GUIDES.filter((g) => g.occasion === o.id).map((g) => `<li><a href="/idees/${g.slug}">${esc(g.title)}</a></li>`).join('')}</ul>` : ''}
</div></section>
<section class="section"><div class="wrap">
  <h2>Comment ça marche</h2>
  ${howVideo}
</div></section>
<section class="section"><div class="wrap">${priceBox}</div></section>
<section class="section"><div class="wrap narrow">
  <h2>Questions fréquentes</h2>
  ${faqHtml(faq)}
  <p style="text-align:center;margin-top:30px">Autres occasions : ${OCCASIONS.filter((x) => x.id !== o.id).map((x) => `<a href="/${x.id}">${esc(x.label)}</a>`).join(' · ')}</p>
</div></section>
</main>`,
  });
}

const premiumBadge = FREE_MODE ? '' : ' <span class="opt-badge premium" data-premium>premium</span>';
pages['creer.html'] = layout({
  title: `Créer ma page — ${SITE_NAME}`,
  description: 'Crée ta page cadeau personnalisée : lettre, photos, souvenirs, musique. Aperçu en direct et gratuit.',
  path: '/creer',
  scripts: '<script type="module" src="/assets/js/editor.js"></script>',
  body: `<main class="editor">
<div>
  <div class="notice" id="edit-banner" hidden>Tu modifies une page existante. <a id="view-link" href="#" target="_blank" rel="noopener" hidden>Voir la page en ligne</a></div>
  <div class="notice" id="my-pages" hidden><strong>Tes pages créées sur cet appareil :</strong><ul style="margin:6px 0 0"></ul></div>
  <div id="notice" class="notice" hidden role="alert"></div>
  <div class="notice field" id="gift-top" hidden data-gift>
    <label for="gift-code-top">Tu as un code cadeau ? Active-le ici</label>
    <div class="gift-row"><input type="text" id="gift-code-top" maxlength="40" placeholder="Exemple : CADEAU123" autocomplete="off" autocapitalize="characters" spellcheck="false"><button type="button" class="btn small">Activer</button></div>
    <p class="help" role="status"></p>
  </div>
  <div class="notice ok" id="gift-on" role="status" hidden>
    <p>Code <strong id="gift-on-name"></strong> activé : ta page est offerte, toutes options comprises.</p>
    <button type="button" class="btn ghost small" id="gift-remove">Retirer ce code</button>
  </div>
  <form id="editor-form">
    <fieldset>
      <legend>L’occasion</legend>
      <div class="chips" id="occasion-chips"></div>
      <div class="field"><span class="label">Couleurs</span><div class="swatches" id="theme-swatches"></div></div>
      <div class="field"><label for="f-lang">Langue de la page <span class="opt-badge">option</span></label><select id="f-lang"></select><p class="help">Pour offrir la page à quelqu’un qui ne parle pas français : les boutons et titres de la page s’affichent dans cette langue. Tes textes restent tels que tu les écris.</p></div>
    </fieldset>
    <fieldset>
      <legend>Pour qui ?</legend>
      <div class="row2">
        <div class="field"><label for="f-to">Son prénom *</label><input id="f-to" type="text" data-field="to" maxlength="40" placeholder="Léa" required></div>
        <div class="field"><label for="f-from">De la part de</label><input id="f-from" type="text" data-field="from" maxlength="40" placeholder="Hugo"></div>
      </div>
    </fieldset>
    <fieldset>
      <legend>L’ouverture</legend>
      <div class="field"><label for="f-intro">Message sur l’enveloppe</label><input id="f-intro" type="text" data-field="intro" maxlength="100"></div>
      <div class="field"><label for="f-title">Titre de la page *</label><input id="f-title" type="text" data-field="title" maxlength="70" required></div>
    </fieldset>
    <fieldset>
      <legend>Une date qui compte</legend>
      <div class="row2">
        <div class="field"><label for="f-date">Date</label><input id="f-date" type="date" data-field="date"></div>
        <div class="field"><label for="f-dateLabel">Libellé</label><input id="f-dateLabel" type="text" data-field="dateLabel" maxlength="30" placeholder="Ensemble depuis"></div>
      </div>
      <p class="help">Facultatif. La page affiche le nombre de jours écoulés depuis cette date.</p>
    </fieldset>
    <fieldset>
      <legend>Ta lettre</legend>
      <div class="field">
        <label for="f-letter" class="label">Écris avec ton cœur : 200 mots maximum, les retours à la ligne sont conservés</label>
        <textarea id="f-letter" class="letter-input" data-field="letter" maxlength="1200"></textarea>
        <div class="help">Besoin d’un coup de pouce ? Clique sur une idée :</div>
        <div class="ideas" id="letter-ideas"></div>
      </div>
    </fieldset>
    <fieldset id="voice-fieldset">
      <legend>Message vocal${premiumBadge}</legend>
      <p class="help">Enregistre quelques mots avec ta voix (2 minutes maximum). C’est souvent ce qui touche le plus.</p>
      <div class="voice-rec">
        <button type="button" class="btn" id="voice-rec">● Enregistrer</button>
        <label class="btn ghost" for="voice-file">Importer un fichier audio</label>
        <input id="voice-file" class="sr-only" type="file" accept="audio/*">
        <span class="voice-timer" id="voice-timer" hidden>0:00</span>
      </div>
      <div class="voice-preview" id="voice-preview" hidden>
        <audio id="voice-audio" controls preload="metadata"></audio>
        <button type="button" class="btn ghost small" id="voice-del">Supprimer le message</button>
      </div>
      <p class="help" id="voice-status" role="status"></p>
    </fieldset>
    <fieldset>
      <legend>Photos <span id="photo-count" style="font-size:15px;color:var(--muted)"></span></legend>
      <label class="dropzone" id="dropzone">
        <input id="photo-input" type="file" accept="image/*" multiple>
        📷 <strong>Ajouter des photos</strong><br><span style="font-size:13px">Clique ou glisse tes photos ici (10 maximum)</span>
      </label>
      <p class="help" id="photo-status" role="status"></p>
      <div class="photo-list" id="photo-list"></div>
      <p class="help">N’ajoute que des photos que tu as le droit de partager, avec l’accord des personnes visibles. Pour un enfant, demande l’accord de ses parents et évite nom complet, école ou adresse.</p>
    </fieldset>
    <fieldset>
      <legend id="timeline-legend">Frise de souvenirs</legend>
      <p class="help">Facultatif. Des dates et des moments clés.</p>
      <div id="timeline-list"></div>
      <button type="button" class="btn ghost small add-btn" id="add-timeline">+ Ajouter un souvenir</button>
    </fieldset>
    <fieldset>
      <legend id="reasons-legend">Liste</legend>
      <p class="help">Facultatif. Chaque élément devient une carte à retourner.</p>
      <div id="reasons-list"></div>
      <button type="button" class="btn ghost small add-btn" id="add-reason">+ Ajouter</button>
      <div class="ideas" id="reason-ideas"></div>
    </fieldset>
    <fieldset>
      <legend>La chanson</legend>
      <div class="field"><label for="f-music">Lien YouTube ou Spotify</label><input id="f-music" type="url" data-field="music" maxlength="300" placeholder="https://www.youtube.com/watch?v=…" inputmode="url"><p class="help" id="music-status" role="status"></p><div class="field"><span class="label" id="ms-label">Commencer à</span><div class="time-row" role="group" aria-labelledby="ms-label"><input id="f-musicMin" type="number" inputmode="numeric" pattern="[0-9]*" min="0" max="59" placeholder="0" aria-label="Minutes"><span>min</span><input id="f-musicSec" type="number" inputmode="numeric" pattern="[0-9]*" min="0" max="59" placeholder="00" aria-label="Secondes"><span>sec</span></div><p class="help" id="start-help">Par exemple <strong>1 min 05</strong> pour démarrer au refrain. Astuce : sur YouTube, « Partager › Commencer à » puis colle le lien ici, le moment est repris tout seul.</p></div><p class="help">Conseil : préfère YouTube, qui joue le morceau en entier. Avec Spotify, la personne n’entend qu’un extrait de 30 secondes si elle n’est pas connectée à son compte Spotify.</p></div>
    </fieldset>
    <fieldset id="group-fieldset">
      <legend>Carte de groupe${premiumBadge}</legend>
      <label class="check"><input type="checkbox" id="f-group"><span>Inviter d’autres personnes (famille, amis, collègues) à écrire chacune un mot sur la page</span></label>
      <p class="help">Après la publication, tu reçois un <strong>lien d’invitation</strong> à partager (groupe WhatsApp, e-mail…). Chacun écrit son mot sans voir la page, et tu peux retirer un message. 50 messages maximum.</p>
      <div id="group-admin" hidden>
        <div class="share-box"><input id="group-link" type="text" readonly aria-label="Lien d’invitation"><button class="btn small" id="group-copy" type="button">Copier</button></div>
        <p class="help"><a id="group-wa" href="#" target="_blank" rel="noopener">Partager sur WhatsApp</a></p>
        <p class="label" id="group-count"></p>
        <ul class="group-mod" id="group-list"></ul>
      </div>
    </fieldset>
    <fieldset id="quiz-fieldset">
      <legend>Mini-jeu : le quiz <span class="opt-badge">option</span></legend>
      <p class="help">Jusqu’à 5 questions sur vous deux. Coche la bonne réponse : la personne joue et découvre son score.</p>
      <div id="quiz-list"></div>
      <button type="button" class="btn ghost small add-btn" id="add-quiz">+ Ajouter une question</button>
    </fieldset>
    <fieldset>
      <legend>Le mot de la fin</legend>
      <div class="field"><label for="f-finalMessage">Message final</label><textarea id="f-finalMessage" data-field="finalMessage" maxlength="250" rows="3"></textarea></div>
    </fieldset>
    <fieldset id="openat-fieldset">
      <legend>Ouverture programmée${premiumBadge}</legend>
      <p class="help">Envoie le lien quand tu veux : la page reste fermée avec un compte à rebours jusqu’au jour et à l’heure choisis (minuit le jour de son anniversaire, le 24 au soir…).</p>
      <div class="row2">
        <div class="field"><label for="f-openAt">S’ouvre le</label><input id="f-openAt" type="datetime-local"></div>
        <div class="field" style="align-self:end"><button type="button" class="btn ghost small" id="openat-clear" hidden>Retirer la date</button></div>
      </div>
      <p class="help" id="openat-status" role="status"></p>
    </fieldset>
    <fieldset>
      <legend>Question secrète <span style="font-size:15px;color:var(--muted)">(facultatif)</span></legend>
      <p class="help">La page ne s’ouvre qu’avec la bonne réponse (majuscules et accents ignorés). C’est un jeu, pas une protection forte.</p>
      <div class="row2">
        <div class="field"><label for="f-question">Question</label><input id="f-question" type="text" maxlength="100" placeholder="Où s’est-on rencontrés ?"></div>
        <div class="field"><label for="f-answer">Réponse</label><input id="f-answer" type="text" maxlength="60" autocomplete="off" placeholder="au café de la place"></div>
      </div>
    </fieldset>
    <p style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn ghost small" id="reset-btn" hidden>Recommencer à zéro</button><button type="button" class="btn ghost small" id="delete-btn" hidden>Supprimer ma page</button></p>
  </form>
</div>
<aside class="editor-preview" id="preview-pane" aria-label="Aperçu">
  <div class="phone"><iframe id="preview-frame" title="Aperçu de la page"></iframe></div>
  <p>Aperçu en direct</p>
  <button type="button" class="btn close-preview" id="close-preview">Fermer l’aperçu</button>
</aside>
</main>
<div class="publish-bar"><div class="inner">
  <span class="status"><span id="save-status" role="status"></span><span class="price-line" id="price-line"></span></span>
  <div class="actions">
    <button type="button" class="btn ghost preview-toggle" id="preview-toggle">Aperçu</button>
    <button type="button" class="btn ghost" id="pay-btn" hidden>Payer et publier</button>
    <button type="button" class="btn" id="publish-btn">${FREE_MODE ? 'Publier gratuitement' : `Publier — ${PRICE_LABEL}`}</button>
  </div>
</div></div>
<dialog id="publish-dialog">
<div id="pub-check">
  <h2>Avant de publier</h2>
  <p>Relis bien ta page <strong>dans l’aperçu</strong> avant de publier : prénoms, fautes, photos, musique… Une fois le lien envoyé, la personne découvre la page telle qu’elle est.</p>
  <ul class="pub-recap" id="pub-recap"></ul>
  <p class="pub-warn" id="pub-warn" hidden></p>
  <p class="help" style="margin:10px 0 0">Tu pourras encore corriger ta page après, avec ton lien de modification. Mais si la personne l’a déjà ouverte, elle aura vu la première version : mieux vaut tout vérifier maintenant.</p>
  <div class="dialog-actions">
    <button type="button" class="btn ghost" id="pub-edit">Modifier encore</button>
    <button type="button" class="btn ghost" id="pub-preview">Voir l’aperçu</button>
    <button type="button" class="btn" id="pub-ok">Tout est bon, continuer</button>
  </div>
</div>
<div id="pub-final" hidden>
  <h2>Publier ta page</h2>
  <p id="free-info" hidden>Ta page est publiée <strong>gratuitement</strong>, toutes options comprises. Elle est hébergée ${YEARS} ans et modifiable quand tu veux.</p>
  <p class="pay-only" id="pay-info">Ta page sera en ligne <strong>immédiatement après le paiement</strong> de <strong>${PRICE_LABEL}</strong> (TVA non applicable, art. 293 B du CGI), hébergée ${YEARS} ans et modifiable gratuitement.</p>
  <p id="gift-info" hidden><strong>Code <span id="gift-name"></span> activé</strong> : ta page est publiée <strong>gratuitement</strong>, sans paiement. Elle est hébergée ${YEARS} ans et modifiable quand tu veux. Toutes les options sont offertes.</p>
  <div class="field pay-only" data-gift>
    <label for="gift-code">Tu as un code cadeau ? Active-le ici</label>
    <div class="gift-row"><input type="text" id="gift-code" maxlength="40" placeholder="Exemple : CADEAU123" autocomplete="off" autocapitalize="characters" spellcheck="false"><button type="button" class="btn small">Activer</button></div>
    <p class="help" role="status"></p>
  </div>
  <label class="check"><input type="checkbox" id="c-terms"><span>J’ai lu et j’accepte les <a href="/cgv" target="_blank">conditions générales</a> et les <a href="/regles-de-contenu" target="_blank">règles de contenu</a>, et je confirme avoir le droit de publier ces photos et textes.</span></label>
  <label class="check"><input type="checkbox" id="c-waiver"><span>Je demande la mise en ligne immédiate de ma page et je reconnais <strong>perdre mon droit de rétractation</strong> dès qu’elle est fournie (art. L221-28 13° du Code de la consommation).</span></label>
  <p class="pay-only" style="font-size:14px;margin:0">Paiement sécurisé par Stripe : carte bancaire, Apple Pay, Google Pay. Ta page reste modifiable gratuitement après le paiement, et tu es <strong>satisfait ou remboursé pendant 14 jours</strong>.</p>
  <p class="progress" id="publish-progress" role="status"></p>
  <div class="dialog-actions">
    <button type="button" class="btn ghost" id="publish-cancel">Revenir à ma page</button>
    <button type="button" class="btn" id="publish-confirm">${FREE_MODE ? 'Publier ma page' : `Payer ${PRICE_LABEL}`}</button>
  </div>
</div>
</dialog>`,
});

pages['merci.html'] = layout({
  title: `Ta page est en ligne — ${SITE_NAME}`,
  description: 'Ta page est publiée.',
  path: '/merci',
  noindex: true,
  scripts: '<script src="/assets/vendor/qrcode.js" defer></script><script type="module" src="/assets/js/merci.js"></script>',
  body: `<main class="wrap narrow thanks">
  ${FREE_MODE ? `<dialog id="don-dialog" aria-labelledby="don-title">
    <h2 id="don-title" tabindex="-1" autofocus>Ta page est en ligne !</h2>
    <p>Si le site t’a plu, tu peux faire un don du montant que tu veux. C’est facultatif.</p>
    <iframe id="don-frame" title="Faire un don sur Ko-fi"></iframe>
    <button class="btn ghost" id="don-skip" type="button">Passer et voir mon lien</button>
    <p class="send-sub">Rien ne s’affiche ? <a href="${DONATE_URL}" target="_blank" rel="noopener noreferrer">Ouvrir Ko-fi</a></p>
  </dialog>` : ''}
  <p class="notice" id="status" role="status">Un instant…</p>
  <div id="done" hidden>
    <h1>Ta page est en ligne</h1>
    <p>Voici son lien secret. Garde-le précieusement et offre-le quand tu veux.</p>
    <div class="share-box"><input id="page-url" type="text" readonly aria-label="Lien de la page"><button class="btn" id="copy-btn" type="button">Copier</button></div>
    <p class="notice" id="openat-note" hidden></p>
    <section class="send-box" id="group-box" hidden aria-labelledby="group-title">
      <h2 id="group-title">Inviter les proches à écrire</h2>
      <p>Partage ce lien aux proches : chacun ajoute son mot à la page. Tu peux les relire et en retirer depuis ton lien de modification.</p>
      <div class="share-box"><input id="group-link" type="text" readonly aria-label="Lien d’invitation"><button class="btn" id="group-copy" type="button">Copier</button></div>
      <p style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn ghost" id="group-wa" href="#" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" id="group-mail" href="#">E-mail</a></p>
    </section>
    <p style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
      <a class="btn ghost" id="open-link" href="#" target="_blank" rel="noopener">Voir ma page</a>
    </p>
    <section class="send-box" id="source-box" hidden aria-labelledby="source-title">
      <h2 id="source-title">Comment as-tu connu le site ?</h2>
      <div class="chips" id="source-chips" role="group" aria-labelledby="source-title"></div>
      <p class="send-sub" id="source-msg" role="status">Un seul clic, réponse anonyme.</p>
    </section>
    <section class="send-box" aria-labelledby="send-title">
      <h2 id="send-title">Envoyer la page</h2>
      <p class="send-sub">Choisis un message (tu peux le modifier), puis envoie-le comme tu veux.</p>
      <div class="chips" id="msg-styles" role="group" aria-label="Style du message">
        <button type="button" class="chip" data-style="mystere" aria-pressed="true">🤫 Mystérieux</button>
        <button type="button" class="chip" data-style="tendre" aria-pressed="false">🥰 Tendre</button>
        <button type="button" class="chip" data-style="complice" aria-pressed="false">😄 Complice</button>
        <button type="button" class="chip" data-style="lien" aria-pressed="false">🔗 Juste le lien</button>
      </div>
      <textarea id="send-msg" rows="5" aria-label="Message à envoyer"></textarea>
      <div class="send-btns">
        <a class="btn send-wa" id="send-wa" href="#" target="_blank" rel="noopener">WhatsApp</a>
        <a class="btn ghost" id="send-sms" href="#">SMS</a>
        <a class="btn ghost" id="send-mail" href="#">E-mail</a>
        <button class="btn ghost" id="send-copy" type="button">Copier le message</button>
        <button class="btn ghost" id="share-btn" type="button" hidden>Autres applis…</button>
      </div>
      <p class="send-sub">Astuce : sur WhatsApp et Messenger, le lien s’affiche avec un aperçu « Quelqu’un t’a préparé une surprise 💌 », sans rien dévoiler.</p>
    </section>
    ${FREE_MODE ? `<section class="send-box don-box" aria-labelledby="don-box-title">
      <h2 id="don-box-title">💛 Soutenir le site</h2>
      <p class="send-sub">Ta page est gratuite. Si le site t’a plu, tu peux faire un don. C’est facultatif.</p>
      <p><button class="btn" id="don-open" type="button">Faire un don</button></p>
    </section>` : ''}
    <section class="video-box" id="video-box" hidden aria-labelledby="video-title">
      <h2 id="video-title">La vidéo souvenir</h2>
      <p class="send-sub">Un petit film de ta page (lettre, photos, souvenirs), à télécharger ou à partager sur TikTok, Instagram, Snapchat… Gratuit.</p>
      <button class="btn" id="video-btn" type="button">Créer la vidéo</button>
      <button class="btn ghost" id="wallpaper-btn" type="button" hidden>Créer un fond d’écran</button>
    </section>
    <h2>Le QR code</h2>
    <div class="qr" id="qr"></div>
    <p style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
      <button class="btn" id="print-btn" type="button">Imprimer la carte (A6)</button>
      <button class="btn ghost" id="download-qr" type="button">Télécharger le QR code</button>
    </p>
    <div class="callout" id="edit-box" hidden style="text-align:left;margin-top:30px">
      <strong>🔑 Ton lien de modification (ne le partage pas !)</strong>
      <p style="margin:6px 0">Il permet de modifier ou supprimer ta page. Il est enregistré sur cet appareil, mais copie-le ou mets-le en favori pour ne pas le perdre.</p>
      <a class="edit-link" id="edit-link" href="#"></a>
    </div>
    <p style="margin-top:30px;font-size:14px;color:var(--muted)"><span id="invoice-note">Ta facture, qui confirme ta commande, t’est envoyée par e-mail. </span>Une question ? ${email}</p>
  </div>
  <div class="print-card" aria-hidden="true">
    <p>💌</p>
    <h2 id="card-to">Pour toi</h2>
    <p>Quelqu’un t’a préparé une surprise.</p>
    <div class="qr" id="card-qr"></div>
    <p>Scanne-moi avec l’appareil photo de ton téléphone</p>
  </div>
</main>`,
});

pages['admin.html'] = layout({
  title: 'Console', description: 'Console du site', path: '/admin', noindex: true,
  scripts: '<script type="module" src="/assets/js/admin.js"></script>',
  body: `<main class="wrap prose">
  <h1>Visiteurs</h1>
  <p id="stats-out">Connecte-toi ci-dessous pour voir les statistiques.</p>
  <section id="stats-section" hidden>
    <div class="stat-cards" id="stat-cards"></div>
    <h2>30 derniers jours</h2>
    <table class="admin-table"><thead><tr><th>Jour</th><th>Visiteurs</th><th>Pages vues</th><th>Pages créées</th></tr></thead><tbody id="stat-days"></tbody></table>
    <h2>Pages les plus vues ce mois-ci</h2>
    <ul id="stat-top"></ul>
    <h2>Comment les créateurs ont connu le site</h2>
    <p id="stat-sources-empty" hidden>Aucune réponse pour l’instant.</p>
    <table class="admin-table" id="stat-sources-table" hidden><thead><tr><th>Réponse</th><th>Ce mois-ci</th><th>Au total</th></tr></thead><tbody id="stat-sources"></tbody></table>
  </section>
  <section id="pages-section" hidden>
    <h1 style="margin-top:2em">Pages créées</h1>
    <p id="pages-out"></p>
    <table class="admin-table"><thead><tr><th>Créée le</th><th>Titre</th><th>Occasion</th><th>Statut</th><th></th></tr></thead><tbody id="pages"></tbody></table>
  </section>
  <h1 style="margin-top:2em">Signalements</h1>
  <form id="login" style="display:flex;gap:8px;max-width:520px"><input id="token" type="password" placeholder="Jeton administrateur" autocomplete="off"><button class="btn small">Charger</button></form>
  <p id="out"></p>
  <table class="admin-table"><thead><tr><th>Date</th><th>Page</th><th>Motif</th><th>Détails</th><th>Contact</th><th>Actions</th></tr></thead><tbody id="reports"></tbody></table>
</main>`,
});

const e = cfg.editor;
// Sans SIRET : site édité par un particulier pendant la phase de lancement gratuite (aucune vente).
const pro = Boolean(e.siret && String(e.siret).trim());
const launchNote = pro ? '' : `<div class="callout"><p><strong>Site gratuit pour le moment :</strong> chaque personne peut créer une page gratuite, et aucune vente n’a lieu. Un code cadeau permet d’en créer d’autres. Les présentes conditions valent conditions d’utilisation ; les articles 3 à 5 (prix, paiement, rétractation) et la médiation ne s’appliqueront qu’aux commandes payantes, après l’immatriculation de l’éditeur.</p><p>Les dons sur Ko-fi sont facultatifs. Ils n’ouvrent droit à aucun service ni avantage et ne changent rien à ta Page.</p></div>`;
pages['mentions-legales.html'] = layout({
  title: `Mentions légales — ${SITE_NAME}`, description: 'Mentions légales d’Une page pour toi : éditeur du site, hébergeur, contact et signalement des contenus.', path: '/mentions-legales',
  body: `<main class="wrap narrow prose">
<h1>Mentions légales</h1>
<h2>Éditeur du site</h2>
${pro ? `<p>${fill(e.name, 'prénom et nom')}<br>${esc(e.status)}<br>SIRET : ${fill(e.siret, 'SIRET')}<br>Adresse : ${fill(e.address, 'adresse')}<br>E-mail : ${email}<br>Téléphone : ${fill(e.phone, 'téléphone')}<br>Immatriculation : Registre national des entreprises (RNE)<br>TVA non applicable, art. 293 B du CGI.</p>` : `<p>${fill(e.name, 'prénom et nom')}<br>${esc(e.status)}<br>E-mail : ${email}</p><p>Le site est actuellement édité par un particulier, à titre non commercial, pendant sa phase de lancement : aucune vente n’a lieu. Les visiteurs qui le souhaitent peuvent faire un don facultatif sur Ko-fi, sans contrepartie. Les informations de l’entreprise seront publiées ici avant l’ouverture des ventes.</p>`}
<p>Directeur de la publication : ${fill(e.name, 'prénom et nom')}.</p>
<h2>Hébergeur</h2>
<p>Cloudflare, Inc. — 101 Townsend St, San Francisco, CA 94107, États-Unis — Tél. : +1 650 319 8930 — www.cloudflare.com</p>
<h2>Contenus publiés par les utilisateurs</h2>
<p>Les pages personnalisées sont créées par les utilisateurs, qui sont responsables de leur contenu. ${SITE_NAME} agit comme hébergeur de ces contenus. Pour signaler un contenu : bouton « Signaler un contenu » présent sur chaque page, ou ${email}. Voir les <a href="/regles-de-contenu">règles de contenu</a>.</p>
<h2>Propriété intellectuelle</h2>
<p>Le site, son design et ses textes sont protégés. Les contenus des pages restent la propriété de leurs auteurs.</p>
<h2>Liens vers des boutiques</h2>
<p>Certains guides du site proposent des idées de cadeaux avec des liens vers des boutiques en ligne (Amazon, Cdiscount, Fnac). ${affActive ? 'Ces liens peuvent être des liens affiliés : l’éditeur perçoit alors une commission sur les achats effectués après un clic, sans surcoût pour l’acheteur.' : 'À ce jour, ces liens ne rapportent rien à l’éditeur.'}${AFF.amazonTag ? ' En tant que Partenaire Amazon, l’éditeur réalise un bénéfice sur les achats remplissant les conditions requises.' : ''} Ces liens sont signalés comme tels et n’influencent pas le contenu des pages offertes.</p>
</main>`,
});

const m = cfg.mediator;
pages['cgv.html'] = layout({
  title: `Conditions générales de vente — ${SITE_NAME}`, description: 'Conditions générales de vente d’Une page pour toi : prix, options premium, mise en ligne, modification, remboursement.', path: '/cgv',
  body: `<main class="wrap narrow prose">
<h1>Conditions générales de vente</h1>
<p>Version du ${TERMS_VERSION}.</p>
<h2>1. Vendeur</h2>
<p>${pro ? `${fill(e.name, 'prénom et nom')}, ${esc(e.status)}, SIRET ${fill(e.siret, 'SIRET')}, ${fill(e.address, 'adresse')}, ${email} (ci-après « nous »).` : `${fill(e.name, 'prénom et nom')}, ${email} (ci-après « nous »).`}</p>
${launchNote}
<h2>2. Service</h2>
<p>${SITE_NAME} permet de créer une page web personnalisée (textes, photos, liens musicaux) accessible par un lien privé non référencé et un QR code (la « Page »). La Page est un contenu numérique fourni sans support matériel. Elle est hébergée pendant ${YEARS} ans à compter de sa publication, puis supprimée automatiquement. Elle peut être modifiée gratuitement ou supprimée à tout moment pendant cette durée grâce au lien de modification remis après la publication.</p>
<p>Un aperçu gratuit et complet est disponible avant toute commande. La Page s’affiche dans tout navigateur récent (téléphone ou ordinateur) avec une connexion internet. La lecture de la musique dépend de la disponibilité du morceau sur YouTube ou Spotify.</p>
<p>Pour commander, tu dois être majeur(e) ou avoir l’accord d’un parent.</p>
<h2>3. Prix</h2>
<p>Le prix est de ${PRICE_LABEL} TTC par Page, ou de ${PREMIUM_LABEL} TTC pour une Page utilisant au moins une option premium (message vocal, carte de groupe, ouverture programmée). Le prix applicable est affiché avant le paiement et payable une seule fois. Une option premium ne peut pas être ajoutée après coup à une Page payée au prix de base sans régler la différence. TVA non applicable, art. 293 B du CGI. Des codes de réduction peuvent être proposés ponctuellement.</p>
<h2>4. Commande et paiement</h2>
<p>La commande est passée en cliquant sur « Payer » après avoir accepté les présentes conditions. Le paiement est réalisé par carte bancaire, Apple Pay ou Google Pay via le prestataire Stripe. Nous n’avons jamais accès à tes données bancaires. La Page est mise en ligne dès la confirmation du paiement. Une facture confirmant la commande, la version des présentes conditions et ta renonciation au droit de rétractation t’est envoyée par e-mail.</p>
<h2>5. Droit de rétractation</h2>
<p>Conformément à l’article L221-28 13° du Code de la consommation, le droit de rétractation ne peut être exercé pour la fourniture d’un contenu numérique non fourni sur un support matériel dont l’exécution a commencé après accord préalable exprès du consommateur et renoncement exprès à son droit de rétractation. Avant le paiement, tu demandes expressément la mise en ligne immédiate de ta Page et tu reconnais perdre ton droit de rétractation (case à cocher obligatoire). Cette confirmation figure également sur la facture transmise par e-mail.</p>
<p><strong>Satisfait(e) ou remboursé(e) 14 jours :</strong> indépendamment de ce qui précède, et à titre de geste commercial, tu peux demander le remboursement intégral de ta Page pendant 14 jours après l’achat en écrivant à ${email}. Ta Page est alors supprimée.</p>
<h2>6. Ton contenu</h2>
<p>Tu es seul(e) responsable des textes, photos et liens que tu publies. Tu garantis disposer des droits nécessaires, avoir obtenu l’accord des personnes reconnaissables sur les photos (et de leurs parents s’il s’agit de mineurs), et respecter les <a href="/regles-de-contenu">règles de contenu</a>. Aucun fichier audio n’est hébergé : la musique est lue depuis YouTube ou Spotify.</p>
<p>Nous pouvons retirer sans délai une Page manifestement illicite ou contraire aux règles de contenu, notamment après signalement. Dans ce cas, aucun remboursement n’est dû si le retrait résulte d’un manquement de ta part.</p>
<h2>7. Garantie légale de conformité et disponibilité</h2>
<div class="callout"><p><strong>Garantie légale de conformité.</strong> Tu disposes de la garantie légale de conformité des contenus et services numériques (articles L224-25-12 et suivants du Code de la consommation) pendant toute la durée de fourniture de ta Page, soit ${YEARS} ans. Pendant cette durée, tu n’as à prouver que l’existence du défaut de conformité, pas sa date d’apparition. La garantie te donne droit à la mise en conformité sans frais, ou, si elle est impossible, refusée ou tardive, à une réduction du prix ou à la résolution du contrat avec remboursement. Pour l’exercer, écris à ${email}. Cette garantie s’applique indépendamment de toute garantie commerciale.</p></div>
<p>Si ta Page ne fonctionne pas comme décrit, écris-nous : nous la corrigeons, ou te remboursons si la correction est impossible. Nous mettons tout en œuvre pour que la Page reste accessible pendant toute sa durée d’hébergement ; des interruptions ponctuelles pour maintenance ou incident restent possibles.</p>
<h2>8. Données personnelles</h2>
<p>Voir la <a href="/confidentialite">politique de confidentialité</a>.</p>
<h2>9. Réclamations et médiation</h2>
<p>Pour toute réclamation : ${email}. ${pro ? `En cas de litige non résolu, tu peux recourir gratuitement au médiateur de la consommation : ${fill(m.name, 'nom du médiateur')}${m.url ? ` — <a href="${esc(m.url)}" rel="noopener">${esc(m.url)}</a>` : ''}${m.address ? ` — ${esc(m.address)}` : ''}.` : 'Le médiateur de la consommation sera indiqué ici avant l’ouverture des ventes.'}</p>
<h2>10. Droit applicable</h2>
<p>Les présentes conditions sont soumises au droit français. Les règles impératives de protection du consommateur de ton pays de résidence restent applicables.</p>
</main>`,
});

pages['confidentialite.html'] = layout({
  title: `Confidentialité — ${SITE_NAME}`, description: 'Politique de confidentialité d’Une page pour toi : données collectées, durées de conservation, photos, droits RGPD.', path: '/confidentialite',
  body: `<main class="wrap narrow prose">
<h1>Politique de confidentialité</h1>
<p>Responsable du traitement : ${fill(e.name, 'prénom et nom')}, ${email}.</p>
<h2>Ce que nous collectons, pourquoi, combien de temps</h2>
<ul>
<li><strong>Contenu de ta Page</strong> (prénoms, textes, photos, lien musical, question secrète sous forme chiffrée) : pour fournir le service (exécution du contrat). Brouillon envoyé mais non payé : effacé automatiquement après 48 heures. Page payée : ${YEARS} ans, puis effacement automatique. Tu peux la supprimer à tout moment.</li>
<li><strong>Message vocal</strong> (option) : enregistré pour être écouté sur la Page, conservé et supprimé avec elle.</li>
<li><strong>Mots des invités d’une carte de groupe</strong> (prénom et message saisis par chaque invité) : affichés sur la Page, conservés et supprimés avec elle. Le créateur de la Page peut retirer un message à tout moment ; un invité peut demander le retrait du sien via le formulaire de contact.</li>
<li><strong>Lien de modification</strong> : nous n’en conservons qu’une empreinte chiffrée (non réversible).</li>
<li><strong>Paiement</strong> : traité par Stripe, qui nous transmet ton nom, ton e-mail et le statut du paiement (exécution du contrat). Les pièces comptables sont conservées 10 ans (obligation légale).</li>
<li><strong>Formulaire de contact</strong> (nom facultatif, e-mail, message) : transmis par e-mail à l’éditeur pour te répondre (intérêt légitime), puis conservés le temps de traiter ta demande, 1 an au plus.</li>
<li><strong>Signalements</strong> (motif, explication, e-mail facultatif) : pour traiter le signalement (obligation légale d’hébergeur), conservés 1 an. En cas de retrait d’une Page, une trace minimale sans contenu est gardée 30 jours.</li>
<li><strong>Données d’identification des créateurs</strong> (adresse IP, date et type d’opération : création, modification, suppression d’une Page) : conservées 1 an, comme l’impose aux hébergeurs l’article 6 de la loi pour la confiance dans l’économie numérique (obligation légale).</li>
<li><strong>Preuve de ta commande</strong> (identifiant de la Page, date, version des CGV acceptée, renonciation au droit de rétractation, référence du paiement, sans le contenu) : conservée 5 ans pour pouvoir répondre à une éventuelle réclamation (intérêt légitime), même si la Page est supprimée.</li>
<li><strong>Journaux techniques</strong> (adresse IP, date) traités par notre hébergeur pour la sécurité du service (intérêt légitime).</li>
</ul>
<h2>Photos</h2>
<p>Les photos sont redimensionnées dans ton navigateur avant l’envoi, ce qui supprime leurs métadonnées (dont la localisation GPS). Elles ne sont accessibles qu’aux personnes disposant du lien de la Page, ne sont jamais revendues et ne servent à aucune autre fin.</p>
<h2>Personnes figurant sur une Page</h2>
<p>Si tu apparais sur une Page sans y avoir consenti, utilise le bouton « Signaler un contenu » de la Page ou écris à ${email} : nous traitons ces demandes en priorité.</p>
<h2>Cookies et stockage local</h2>
<p>Aucun cookie publicitaire ni outil de mesure d’audience tiers. Les visites sont comptées par un compteur maison, sans cookie : seuls des totaux par jour et par page sont conservés (13 mois maximum), sans adresse IP ni identifiant. Pour ne compter qu’une visite par jour et par appareil, la date de ta dernière visite est mémorisée dans le stockage local de ton navigateur (elle n’est pas envoyée au serveur) ; le comptage est désactivé si ton navigateur envoie « Ne pas suivre » ou « Global Privacy Control ». Si tu réponds à la question facultative « Comment as-tu connu le site ? », seul le total de chaque réponse est conservé, sans lien avec toi ni avec ta page. Ton brouillon et tes liens de modification sont enregistrés uniquement sur ton appareil (stockage local du navigateur), ce qui est strictement nécessaire au service. Juste après la publication d’une page, le formulaire de don facultatif de Ko-fi s’affiche : Ko-fi et ses prestataires (dont PayPal et Google) reçoivent alors ton adresse IP et peuvent déposer leurs propres cookies, selon leurs politiques. L’adresse de ta page ne leur est pas transmise. Stripe dépose ses propres cookies sur sa page de paiement. Les lecteurs YouTube (version « sans cookie ») et Spotify ne sont chargés que si le visiteur clique sur « Écouter » : Google ou Spotify reçoivent alors son adresse IP et peuvent déposer leurs propres traceurs, selon leurs politiques.</p>
<h2>Sous-traitants</h2>
<ul>
<li>Cloudflare, Inc. (hébergement et stockage) — données susceptibles d’être traitées aux États-Unis, encadrées par le Data Privacy Framework et des clauses contractuelles types.</li>
<li>Stripe Payments Europe, Ltd. (paiement, Irlande) — certaines données peuvent être transférées à Stripe, Inc. aux États-Unis, encadrées par le Data Privacy Framework et des clauses contractuelles types.</li>
</ul>
<h2>Tes droits</h2>
<p>Tu disposes des droits d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité. Écris à ${email}. Tu peux aussi définir des directives relatives au sort de tes données après ton décès, et saisir la CNIL (www.cnil.fr).</p>
</main>`,
});

pages['regles-de-contenu.html'] = layout({
  title: `Règles de contenu et signalement — ${SITE_NAME}`, description: 'Règles de contenu d’Une page pour toi : ce qui est interdit sur les pages offertes et comment signaler un contenu.', path: '/regles-de-contenu',
  body: `<main class="wrap narrow prose">
<h1>Règles de contenu et signalement</h1>
<p>${SITE_NAME} sert à offrir des pages bienveillantes. Sont interdits notamment :</p>
<ul>
<li>les photos ou informations d’une personne publiées sans son accord, et toute atteinte à la vie privée ;</li>
<li>la nudité, les contenus sexuels, et tout contenu sexualisant un mineur ;</li>
<li>le harcèlement, les menaces, l’incitation à la haine ou à la violence ;</li>
<li>les contenus contrefaisants (photos ou textes dont tu n’as pas les droits) ;</li>
<li>les arnaques, l’hameçonnage et toute utilisation commerciale ou publicitaire ;</li>
<li>plus généralement, tout contenu illicite.</li>
</ul>
<h2>Signaler un contenu</h2>
<p>Chaque Page comporte un bouton « Signaler un contenu ». Tu peux aussi écrire à ${email} en indiquant le lien de la Page, le motif et une explication. Point de contact unique (y compris pour les autorités) : ${email}, en français ou en anglais.</p>
<h2>Ce que nous faisons</h2>
<p>Chaque signalement est examiné par une personne, sans outil automatisé, avec diligence. Nous retirons promptement les contenus manifestement illicites ou contraires à ces règles. En cas de menace pour la vie ou la sécurité d’une personne, nous informons les autorités compétentes (plateforme Pharos, procureur de la République).</p>
<p>Quand nous retirons une Page, nous en informons son auteur par e-mail (adresse fournie lors du paiement) avec un exposé des motifs : la mesure prise, les faits en cause, la règle enfreinte (loi ou présentes règles), le fait que la décision a été prise sans moyen automatisé, et les voies de recours : nous répondre pour contester, saisir un médiateur, ou saisir le juge. L’auteur d’un signalement en est également informé s’il a laissé son adresse. L’auteur d’un signalement abusif s’expose à des poursuites (article 6 de la loi pour la confiance dans l’économie numérique).</p>
</main>`,
});

pages['contact.html'] = layout({
  title: `Contact — ${SITE_NAME}`,
  description: 'Une question, une idée, un problème avec ta page ? Écris-nous, on te répond rapidement.',
  path: '/contact',
  scripts: '<script type="module" src="/assets/js/contact.js"></script>',
  body: `<main class="wrap narrow prose">
<h1>Nous contacter</h1>
<p>Une question, une idée, un souci avec ta page ? Écris-nous, on te répond rapidement. Pour signaler une page offerte, utilise plutôt le bouton « Signaler un contenu » en bas de la page concernée.</p>
<form id="contact-form" class="contact-form" novalidate>
  <div class="field"><label for="c-name">Ton prénom (facultatif)</label><input id="c-name" type="text" maxlength="80" autocomplete="given-name"></div>
  <div class="field"><label for="c-email">Ton e-mail *</label><input id="c-email" type="email" maxlength="200" autocomplete="email" required></div>
  <div class="field"><label for="c-message">Ton message *</label><textarea id="c-message" rows="6" maxlength="3000" required></textarea></div>
  <div class="hp" aria-hidden="true"><label for="c-website">Ne pas remplir</label><input id="c-website" type="text" tabindex="-1" autocomplete="off"></div>
  <p class="help">Tes coordonnées servent uniquement à te répondre (voir la <a href="/confidentialite">politique de confidentialité</a>).</p>
  <p id="contact-status" class="notice" role="status" hidden></p>
  <button class="btn" type="submit" id="contact-send">Envoyer</button>
</form>
<p style="margin-top:28px">Tu peux aussi écrire directement à ${email}.</p>
</main>`,
});

pages['ecrire.html'] = layout({
  title: `Écris un mot — ${SITE_NAME}`,
  description: 'Laisse ton message dans une page cadeau collective.',
  path: '/ecrire', noindex: true,
  scripts: '<script type="module" src="/assets/js/ecrire.js"></script>',
  body: `<main class="wrap narrow prose">
<p class="notice" id="g-status" role="status">Un instant…</p>
<div id="g-box" hidden>
  <h1 id="g-title"></h1>
  <p id="g-intro"></p>
  <form id="g-form" class="contact-form" novalidate>
    <div class="field"><label for="g-name">Ton prénom *</label><input id="g-name" type="text" maxlength="40" autocomplete="given-name" required></div>
    <div class="field"><label for="g-text">Ton message *</label><textarea id="g-text" rows="5" maxlength="300" required></textarea><div class="counter-hint" id="g-count">0 / 300</div></div>
    <div class="hp" aria-hidden="true"><label for="g-website">Ne pas remplir</label><input id="g-website" type="text" tabindex="-1" autocomplete="off"></div>
    <p class="help">Ton prénom et ton message apparaîtront sur la page offerte. La personne qui a créé la page peut retirer un message. Respecte les <a href="/regles-de-contenu" target="_blank">règles de contenu</a>.</p>
    <p id="g-err" class="notice error" role="alert" hidden></p>
    <button class="btn" type="submit" id="g-send">Ajouter mon mot</button>
  </form>
</div>
<div id="g-done" hidden style="text-align:center">
  <h1>Merci</h1>
  <p id="g-done-text"></p>
  <p><a class="btn ghost" href="/?ref=groupe">Créer ma propre page</a></p>
</div>
</main>`,
});

pages['404.html'] = layout({
  title: `Page introuvable — ${SITE_NAME}`, description: 'Page introuvable.', path: '/404', noindex: true,
  body: `<main class="wrap narrow prose" style="text-align:center"><h1>Oups, cette page n’existe pas</h1><p><a class="btn" href="/">Retour à l’accueil</a></p></main>`,
});

mkdirSync(join(pub, 'idees'), { recursive: true });
for (const [file, html] of Object.entries(pages)) writeFileSync(join(pub, file), html);

const today = new Date().toISOString().slice(0, 10);
const indexable = [
  ['/', today], ...OCCASIONS.map((o) => [`/${o.id}`, today]), ['/idees', today], ...GUIDES.map((g) => [`/idees/${g.slug}`, g.date]),
  ['/contact'], ['/mentions-legales'], ['/cgv'], ['/confidentialite'], ['/regles-de-contenu'],
];
writeFileSync(join(pub, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map(([p, d]) => `  <url><loc>${SITE}${p}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);
writeFileSync(join(pub, 'robots.txt'), `User-agent: *
Disallow: /p/
Disallow: /api/
Disallow: /admin
Disallow: /merci
Disallow: /voir
Disallow: /ecrire
Sitemap: ${SITE}/sitemap.xml
`);

const unique = [...new Set(missing)];
console.log(`${Object.keys(pages).length} pages générées.`);
if (unique.length) console.warn(`⚠ À compléter dans site.config.json avant la mise en vente : ${unique.join(', ')}`);
