import { EN } from './translations/en.js';
import { AR } from './translations/ar.js';

const DICTIONARIES = { en: EN, ar: AR };

export function getLang() {
  return localStorage.getItem('alforsan_lang') || 'en';
}

export function t(key) {
  const lang = getLang();
  return DICTIONARIES[lang]?.[key] ?? DICTIONARIES.en[key] ?? key;
}

export function applyLanguage(lang = getLang()) {
  const normalized = lang === 'ar' ? 'ar' : 'en';
  localStorage.setItem('alforsan_lang', normalized);
  document.documentElement.lang = normalized;
  document.documentElement.dir = normalized === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) {
      el.textContent = t(key);
    }
  });

  window.dispatchEvent(new CustomEvent('langChanged', { detail: normalized }));
}