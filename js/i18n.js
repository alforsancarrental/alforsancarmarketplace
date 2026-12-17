import { EN } from './translations/en.js';
import { AR, AR_TEXT } from './translations/ar.js';

const DICTIONARIES = { en: EN, ar: AR };
const EN_TEXT = Object.fromEntries(
  Object.entries(AR_TEXT).map(([english, arabic]) => [arabic, english])
);
const originalText = new WeakMap();
const renderedText = new WeakMap();
const originalAttributes = new WeakMap();

export function getLang() {
  return localStorage.getItem('alforsan_lang') || 'en';
}

export function t(key, params = {}) {
  const lang = getLang() === 'ar' ? 'ar' : 'en';
  let value = DICTIONARIES[lang]?.[key] ?? DICTIONARIES.en[key] ?? key;
  Object.entries(params).forEach(([name, replacement]) => {
    value = value.split(`{${name}}`).join(String(replacement));
  });
  return value;
}

function translatePattern(text, lang) {
  let match;
  if (lang === 'ar') {
    match = /^(.+) \| ALFORSAN$/.exec(text);
    if (match) return `${match[1]} | سوق الفرسان`;
    match = /^Welcome, (.+)$/.exec(text);
    if (match) return `مرحباً، ${match[1]}`;
    match = /^Welcome back, (.+)!$/.exec(text);
    if (match) return `مرحباً بعودتك، ${match[1]}!`;
    match = /^(\d+) Vehicles? Found$/.exec(text);
    if (match) return `تم العثور على ${match[1]} مركبة`;
    match = /^Uploaded (\d+) vehicles? as Pending Review\.$/.exec(text);
    if (match) return `تم رفع ${match[1]} مركبة وهي قيد المراجعة.`;
    match = /^Selected: (.+)$/.exec(text);
    if (match) return `تم الاختيار: ${AR_TEXT[match[1]] || match[1]}`;
    match = /^\((.+)\)\. Proceeds to vehicle submission; final activation follows admin review\.$/.exec(text);
    if (match) return `(${match[1] === 'FREE' ? 'مجاني' : match[1]}). انتقل إلى إرسال السيارة؛ ويخضع التفعيل النهائي لمراجعة الإدارة.`;
    match = /^Listing (.+) flagged for admin review\.$/.exec(text);
    if (match) return `تم الإبلاغ عن الإعلان ${match[1]} لمراجعته من الإدارة.`;
    match = /^Listing (.+) set to (.+)\.$/.exec(text);
    if (match) return `تم تغيير حالة الإعلان ${match[1]} إلى ${AR_TEXT[match[2]] || match[2]}.`;
    match = /^© (\d+) ALFORSAN CAR MARKETPLACE\. All rights reserved\.$/.exec(text);
    if (match) return `© ${match[1]} سوق الفرسان للسيارات. جميع الحقوق محفوظة.`;
    match = /^(.+) — Dealer Portal$/.exec(text);
    if (match) return `${match[1]} — بوابة المعرض`;
    match = /^Seller's asking price: (.+) • Displayed currency is an approximate conversion\.$/.exec(text);
    if (match) return `السعر المطلوب من البائع: ${match[1]} • العملة المعروضة تحويل تقريبي.`;
    match = /^(.+) exceeds 5 MB limit and was skipped\.$/.exec(text);
    if (match) return `تم تجاهل الملف ${match[1]} لتجاوز حجمه 5 ميغابايت.`;
    match = /^(.+) exceeds 10 MB limit and was skipped\.$/.exec(text);
    if (match) return `تم تجاهل الملف ${match[1]} لتجاوز حجمه 10 ميغابايت.`;
    match = /^Reference (.+) for your$/.exec(text);
    if (match) return `الرقم المرجعي ${match[1]} لإعلان`;
    match = /^📷 (\d+) photos?$/.exec(text);
    if (match) return `📷 ${match[1]} ${match[1] === '1' ? 'صورة' : 'صور'}`;
    match = /^🔒 (\d+) private docs?$/.exec(text);
    if (match) return `🔒 ${match[1]} مستندات خاصة`;
  } else {
    match = /^(.+) \| سوق الفرسان$/.exec(text);
    if (match) return `${match[1]} | ALFORSAN`;
    match = /^مرحباً، (.+)$/.exec(text);
    if (match) return `Welcome, ${match[1]}`;
    match = /^مرحباً بعودتك، (.+)!$/.exec(text);
    if (match) return `Welcome back, ${match[1]}!`;
    match = /^تم العثور على (\d+) مركبة$/.exec(text);
    if (match) return `${match[1]} Vehicles Found`;
    match = /^تم رفع (\d+) مركبة وهي قيد المراجعة\.$/.exec(text);
    if (match) return `Uploaded ${match[1]} vehicles as Pending Review.`;
    match = /^تم الاختيار: (.+)$/.exec(text);
    if (match) return `Selected: ${EN_TEXT[match[1]] || match[1]}`;
    match = /^\((.+)\)\. انتقل إلى إرسال السيارة؛ ويخضع التفعيل النهائي لمراجعة الإدارة\.$/.exec(text);
    if (match) return `(${match[1] === 'مجاني' ? 'FREE' : match[1]}). Proceeds to vehicle submission; final activation follows admin review.`;
    match = /^تم الإبلاغ عن الإعلان (.+) لمراجعته من الإدارة\.$/.exec(text);
    if (match) return `Listing ${match[1]} flagged for admin review.`;
    match = /^تم تغيير حالة الإعلان (.+) إلى (.+)\.$/.exec(text);
    if (match) return `Listing ${match[1]} set to ${EN_TEXT[match[2]] || match[2]}.`;
    match = /^© (\d+) سوق الفرسان للسيارات\. جميع الحقوق محفوظة\.$/.exec(text);
    if (match) return `© ${match[1]} ALFORSAN CAR MARKETPLACE. All rights reserved.`;
    match = /^(.+) — بوابة المعرض$/.exec(text);
    if (match) return `${match[1]} — Dealer Portal`;
    match = /^السعر المطلوب من البائع: (.+) • العملة المعروضة تحويل تقريبي\.$/.exec(text);
    if (match) return `Seller's asking price: ${match[1]} • Displayed currency is an approximate conversion.`;
    match = /^تم تجاهل الملف (.+) لتجاوز حجمه 5 ميغابايت\.$/.exec(text);
    if (match) return `${match[1]} exceeds 5 MB limit and was skipped.`;
    match = /^تم تجاهل الملف (.+) لتجاوز حجمه 10 ميغابايت\.$/.exec(text);
    if (match) return `${match[1]} exceeds 10 MB limit and was skipped.`;
    match = /^📷 (\d+) (?:صورة|صور)$/.exec(text);
    if (match) return `📷 ${match[1]} photos`;
    match = /^🔒 (\d+) مستندات خاصة$/.exec(text);
    if (match) return `🔒 ${match[1]} private docs`;
  }
  const footerMatch = /^.{1} (\d+) (?:ALFORSAN CAR MARKETPLACE\. All rights reserved\.|سوق الفرسان للسيارات\. جميع الحقوق محفوظة\.)$/.exec(text);
  if (footerMatch) {
    return lang === 'ar'
      ? `\u00a9 ${footerMatch[1]} سوق الفرسان للسيارات. جميع الحقوق محفوظة.`
      : `\u00a9 ${footerMatch[1]} ALFORSAN CAR MARKETPLACE. All rights reserved.`;
  }
  return null;
}

function translateValue(value, lang) {
  const trimmed = value.trim();
  if (!trimmed) return value;

  const translated = lang === 'ar'
    ? AR_TEXT[trimmed] || translatePattern(trimmed, lang)
    : EN_TEXT[trimmed] || translatePattern(trimmed, lang);
  if (!translated) return value;

  const start = value.indexOf(trimmed);
  return `${value.slice(0, start)}${translated}${value.slice(start + trimmed.length)}`;
}

function translateTextNode(node, lang) {
  if (node.parentElement?.closest('[data-i18n-preserve]')) return;
  if (node.parentElement?.closest('[data-i18n]')) return;

  const current = node.nodeValue || '';
  if (!originalText.has(node) || current !== renderedText.get(node)) {
    originalText.set(node, current);
  }
  const next = translateValue(originalText.get(node), lang);
  if (current !== next) node.nodeValue = next;
  renderedText.set(node, next);
}

function translateAttribute(element, attribute, lang) {
  const isDescription = attribute === 'content'
    && element.tagName === 'META'
    && element.getAttribute('name') === 'description';
  const isButtonValue = attribute === 'value'
    && element.tagName === 'INPUT'
    && ['button', 'submit', 'reset'].includes(element.type);
  const isLocalizedValue = attribute === 'value'
    && element.hasAttribute('data-i18n-value');
  if (attribute === 'content' && !isDescription) return;
  if (attribute === 'value' && !isButtonValue && !isLocalizedValue) return;

  const current = element.getAttribute(attribute);
  if (current === null) return;

  let attributes = originalAttributes.get(element);
  if (!attributes) {
    attributes = new Map();
    originalAttributes.set(element, attributes);
  }

  let entry = attributes.get(attribute);
  if (!entry || current !== entry.rendered) {
    entry = { source: current, rendered: current };
    attributes.set(attribute, entry);
  }

  const next = translateValue(entry.source, lang);
  if (current !== next) element.setAttribute(attribute, next);
  entry.rendered = next;
}

function translateSubtree(node, lang) {
  if (node.nodeType === Node.TEXT_NODE) {
    translateTextNode(node, lang);
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;

  const element = node;
  if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(element.tagName)) return;
  if (element.hasAttribute('data-i18n-preserve')) return;

  ['placeholder', 'title', 'aria-label', 'alt', 'content', 'value'].forEach((attribute) => {
    translateAttribute(element, attribute, lang);
  });

  const key = element.getAttribute('data-i18n');
  if (key) {
    const translated = DICTIONARIES[lang]?.[key] ?? DICTIONARIES.en[key] ?? key;
    if (element.textContent !== translated) element.textContent = translated;
    return;
  }

  Array.from(element.childNodes).forEach((child) => translateSubtree(child, lang));
}

function updateLanguageSwitcher(lang) {
  const button = document.getElementById('lang-switcher');
  if (!button) return;
  button.dataset.i18nPreserve = 'true';
  button.textContent = lang === 'en' ? 'العربية' : 'English';
  button.setAttribute('aria-label', lang === 'en' ? 'Switch language to Arabic' : 'التبديل إلى الإنجليزية');
}

export function initLanguageSwitcher({ dashboard = false } = {}) {
  let button = document.getElementById('lang-switcher');
  if (!button && dashboard) {
    const sidebar = document.querySelector('.dash-sidebar');
    const nav = sidebar?.querySelector('.dash-nav');
    if (!sidebar || !nav) return;

    button = document.createElement('button');
    button.type = 'button';
    button.id = 'lang-switcher';
    button.className = 'dash-lang-switcher';
    sidebar.insertBefore(button, nav);
  }
  if (!button) return;

  if (button.dataset.languageSwitcherReady !== 'true') {
    button.dataset.languageSwitcherReady = 'true';
    button.addEventListener('click', () => {
      applyLanguage(getLang() === 'ar' ? 'en' : 'ar');
    });
  }
  updateLanguageSwitcher(getLang() === 'ar' ? 'ar' : 'en');
}

export function applyLanguage(lang = getLang()) {
  const normalized = lang === 'ar' ? 'ar' : 'en';
  localStorage.setItem('alforsan_lang', normalized);
  document.documentElement.lang = normalized;
  document.documentElement.dir = normalized === 'ar' ? 'rtl' : 'ltr';

  translateSubtree(document.documentElement, normalized);
  updateLanguageSwitcher(normalized);

  window.dispatchEvent(new CustomEvent('langChanged', { detail: normalized }));
}

document.addEventListener('change', (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.type !== 'file') return;
  const filename = document.getElementById(`${input.id}-name`);
  if (!filename) return;
  filename.textContent = Array.from(input.files || [])
    .map((file) => file.name)
    .join(', ') || 'No file chosen';
});

if (typeof MutationObserver !== 'undefined' && document.documentElement) {
  const languageObserver = new MutationObserver((records) => {
    const lang = getLang() === 'ar' ? 'ar' : 'en';
    records.forEach((record) => {
      if (record.type === 'characterData') {
        translateTextNode(record.target, lang);
      } else if (record.type === 'attributes') {
        translateAttribute(record.target, record.attributeName, lang);
      } else {
        record.addedNodes.forEach((node) => translateSubtree(node, lang));
      }
    });
  });
  languageObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['placeholder', 'title', 'aria-label', 'alt', 'content', 'value'],
    characterData: true,
    childList: true,
    subtree: true,
  });
}
