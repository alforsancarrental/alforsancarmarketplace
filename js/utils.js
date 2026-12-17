import { CURRENCIES } from './config.js';

export function escapeHTML(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function getCurrency() {
  return localStorage.getItem('alforsan_currency') || 'AED';
}

export function setCurrency(code) {
  if (CURRENCIES[code]) {
    localStorage.setItem('alforsan_currency', code);
    window.dispatchEvent(new CustomEvent('currencyChanged', { detail: code }));
  }
}

export function formatPrice(amountInAED, targetCode = getCurrency()) {
  const cfg = CURRENCIES[targetCode] || CURRENCIES.AED;
  const converted = Math.round(Number(amountInAED || 0) * cfg.rate);
  return `${cfg.symbol} ${converted.toLocaleString('en-US')}`;
}

export function formatNumber(num) {
  return Number(num || 0).toLocaleString('en-US');
}

export function getFavourites() {
  try {
    return JSON.parse(localStorage.getItem('alforsan_favs') || '[]');
  } catch {
    return [];
  }
}

export function toggleFavourite(id) {
  const favs = getFavourites();
  const idx = favs.indexOf(id);
  if (idx >= 0) favs.splice(idx, 1);
  else favs.push(id);
  localStorage.setItem('alforsan_favs', JSON.stringify(favs));
  return idx < 0;
}

export function showToast(message) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}