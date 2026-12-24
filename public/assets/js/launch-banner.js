// Bandeau « une page gratuite par personne » en haut des pages du site (sauf là où il serait inutile).
import { FREE_MODE } from './launch.js';

if (FREE_MODE && !/^\/(creer|merci|admin)/.test(location.pathname)) {
  const bar = document.createElement('div');
  bar.className = 'launch-bar';
  const a = document.createElement('a');
  a.href = '/creer';
  a.textContent = 'Ta première page est gratuite. Créer ma page';
  bar.append(a);
  document.body.prepend(bar);
}
