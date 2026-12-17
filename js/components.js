import { APP_CONFIG, CURRENCIES } from './config.js';
import { getCurrency, setCurrency } from './utils.js';
import { applyLanguage, getLang } from './i18n.js';

export function renderNavbar(activePage = 'home') {
  const el = document.getElementById('site-header');
  if (!el) return;

  const currentCurrency = getCurrency();
  const currentLang = getLang();
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';

  el.innerHTML = `
    <header class="navbar">
      <div class="container navbar-inner">
        <a href="index.html" class="brand">
          <span class="brand-mark">A</span>
          <span class="brand-text">
            <span class="brand-name">${APP_CONFIG.brandName}</span>
            <span class="brand-sub" data-i18n="brandSub">${currentLang === 'ar' ? 'سوق السيارات' : 'Car Marketplace'}</span>
          </span>
        </a>

        <ul class="nav-links" id="nav-links">
          <li><a href="index.html" class="${activePage === 'home' ? 'active' : ''}" data-i18n="navHome">${currentLang === 'ar' ? 'الرئيسية' : 'Home'}</a></li>
          <li><a href="browse.html" class="${activePage === 'browse' ? 'active' : ''}" data-i18n="navBrowse">${currentLang === 'ar' ? 'تصفح السيارات' : 'Browse Cars'}</a></li>
          <li><a href="packages.html" class="${activePage === 'packages' ? 'active' : ''}" data-i18n="navPackages">${currentLang === 'ar' ? 'الباقات' : 'Packages'}</a></li>
          <li><a href="about.html" class="${activePage === 'about' ? 'active' : ''}" data-i18n="navAbout">${currentLang === 'ar' ? 'من نحن' : 'About Us'}</a></li>
          <li><a href="contact.html" class="${activePage === 'contact' ? 'active' : ''}" data-i18n="navContact">${currentLang === 'ar' ? 'تواصل معنا' : 'Contact'}</a></li>
        </ul>

        <div class="nav-actions">
          <select class="nav-select" id="currency-switcher" aria-label="Currency">
            ${Object.keys(CURRENCIES)
              .map((code) => `<option value="${code}" ${code === currentCurrency ? 'selected' : ''}>${code}</option>`)
              .join('')}
          </select>
          <button type="button" class="nav-select" id="lang-switcher" aria-label="Language">
            ${currentLang === 'en' ? 'AR' : 'EN'}
          </button>
          <a href="login.html" class="btn btn-outline-light btn-sm" data-i18n="login">${currentLang === 'ar' ? 'تسجيل الدخول' : 'Login'}</a>
          <a href="sell.html" class="btn btn-gold btn-sm" data-i18n="sellCar">${currentLang === 'ar' ? '+ أعلن عن سيارتك' : '+ Sell Your Car'}</a>
          <button type="button" class="mobile-toggle" id="mobile-toggle" aria-label="Menu">☰</button>
        </div>
      </div>
    </header>
  `;

  applyLanguage(currentLang);

  document.getElementById('mobile-toggle')?.addEventListener('click', () => {
    document.getElementById('nav-links')?.classList.toggle('open');
  });

  document.getElementById('currency-switcher')?.addEventListener('change', (e) => {
    setCurrency(e.target.value);
  });

  document.getElementById('lang-switcher')?.addEventListener('click', () => {
    const next = getLang() === 'en' ? 'ar' : 'en';
    applyLanguage(next);
    renderNavbar(activePage);
  });
}

export function renderFooter() {
  const el = document.getElementById('site-footer');
  if (!el) return;

  const year = new Date().getFullYear();
  el.innerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="brand" style="margin-bottom: 1rem;">
              <span class="brand-mark">A</span>
              <span class="brand-text">
                <span class="brand-name">${APP_CONFIG.brandName}</span>
                <span class="brand-sub">Car Marketplace</span>
              </span>
            </div>
            <p style="font-size: 0.9rem; max-width: 320px;">
              Buy and sell cars with confidence. Discover great vehicles from private sellers and trusted dealers — every listing reviewed before going live.
            </p>
          </div>

          <div>
            <h4>Marketplace</h4>
            <ul class="footer-links">
              <li><a href="browse.html">Browse Cars</a></li>
              <li><a href="sell.html">Sell Your Car</a></li>
              <li><a href="packages.html">Advertising Packages</a></li>
              <li><a href="register.html?role=dealer">Dealer Registration</a></li>
            </ul>
          </div>

          <div>
            <h4>Company</h4>
            <ul class="footer-links">
              <li><a href="about.html">About Us</a></li>
              <li><a href="contact.html">Contact Us</a></li>
              <li><a href="faq.html">FAQ</a></li>
              <li><a href="terms.html">Terms & Conditions</a></li>
              <li><a href="privacy.html">Privacy Policy</a></li>
              <li><a href="seller-agreement.html">Seller Agreement</a></li>
            </ul>
          </div>

          <div>
            <h4>Direct Contact</h4>
            <ul class="footer-links">
              <li>Email: ${APP_CONFIG.supportEmail}</li>
              <li><a href="https://wa.me/${APP_CONFIG.whatsappNumber}" target="_blank" rel="noopener">WhatsApp Support →</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>© ${year} ${APP_CONFIG.platformName}. All rights reserved.</span>
          <span>Powered by ALFORSAN</span>
        </div>
      </div>
    </footer>
  `;
}

export function syncPageLanguage() {
  applyLanguage(getLang());
}