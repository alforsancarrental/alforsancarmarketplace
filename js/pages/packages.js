import { renderNavbar, renderFooter } from '../components.js';
import { escapeHTML, formatPrice, showToast } from '../utils.js';

renderNavbar('packages');
renderFooter();

const PACKAGES = [
  {
    id: 'free-standard',
    name: 'Standard Free Listing',
    desc: 'Ideal for individual owners selling a single vehicle.',
    priceAED: 0,
    cycle: '14 Days Active • Free Promotional Tier',
    featured: false,
    features: [
      '1 vehicle advertisement',
      'Standard search placement',
      'Admin approval & doc check',
      'Direct buyer & WhatsApp enquiries',
    ],
  },
  {
    id: 'featured-boost',
    name: 'Featured Spotlight',
    desc: 'Stand out on the homepage and top search results.',
    priceAED: 149,
    cycle: '30 Days Featured Placement',
    featured: true,
    features: [
      'Homepage Featured Vehicles spot',
      'Gold Featured badge on listing card',
      'Priority in search results',
      'Full admin review & support',
    ],
  },
  {
    id: 'dealer-monthly',
    name: 'Dealer Monthly',
    desc: 'Built for registered car showrooms & fleet sellers.',
    priceAED: 899,
    cycle: 'Per Month • Billed Monthly',
    featured: false,
    features: [
      'Up to 25 active showroom listings',
      'Dealer badge & showroom profile',
      'Bulk CSV vehicle uploads',
      '5 featured listing credits included',
    ],
  },
  {
    id: 'dealer-annual',
    name: 'Dealer Annual Pro',
    desc: 'Maximum volume and savings for established dealerships.',
    priceAED: 7990,
    cycle: 'Per Year • Save over 25%',
    featured: false,
    features: [
      'Up to 100 active showroom listings',
      'Verified Dealer + Premium profile',
      'Unlimited bulk CSV uploads',
      '25 featured listing credits included',
    ],
  },
];

let discountRate = 0;

function renderPackages() {
  const grid = document.getElementById('packages-grid');
  grid.innerHTML = PACKAGES.map((pkg) => {
    const finalAED =
      pkg.priceAED === 0 ? 0 : Math.round(pkg.priceAED * (1 - discountRate));
    const priceLabel =
      finalAED === 0 ? 'FREE' : formatPrice(finalAED);

    return `
      <article class="plan-card ${pkg.featured ? 'featured-plan' : ''}">
        <div class="plan-name">${escapeHTML(pkg.name)}</div>
        <p class="plan-desc">${escapeHTML(pkg.desc)}</p>
        <div class="plan-price">${priceLabel}</div>
        <div class="plan-cycle">${escapeHTML(pkg.cycle)}</div>
        <ul class="plan-features">
          ${pkg.features.map((f) => `<li>${escapeHTML(f)}</li>`).join('')}
        </ul>
        <button type="button" class="btn ${pkg.featured ? 'btn-gold' : 'btn-dark'}" data-select-plan="${escapeHTML(pkg.id)}" data-final-aed="${finalAED}">
          ${finalAED === 0 ? 'Select Free Listing' : 'Select Package'}
        </button>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('[data-select-plan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pkg = PACKAGES.find((p) => p.id === btn.dataset.selectPlan);
      const finalAED = Number(btn.dataset.finalAed);
      localStorage.setItem('alforsan_selected_package', JSON.stringify({ id: pkg.id, name: pkg.name, priceAED: finalAED }));

      const box = document.getElementById('selected-plan-box');
      const details = document.getElementById('selected-plan-details');
      box.style.display = 'block';
      details.innerHTML = `You selected <strong>${escapeHTML(pkg.name)}</strong> (${finalAED === 0 ? 'FREE' : formatPrice(finalAED)}). Proceeds to vehicle submission; final activation follows admin review.`;
      showToast(`Selected: ${pkg.name}`);
    });
  });
}

document.getElementById('apply-promo-btn').addEventListener('click', () => {
  const code = document.getElementById('promo-input').value.trim().toUpperCase();
  if (code === 'ALFORSAN20') {
    discountRate = 0.2;
    showToast('20% promotional discount applied to paid packages!');
  } else if (!code) {
    discountRate = 0;
    showToast('Promo code cleared.');
  } else {
    discountRate = 0;
    showToast('Invalid code. Try ALFORSAN20 in demo mode.');
  }
  renderPackages();
});

window.addEventListener('currencyChanged', renderPackages);
renderPackages();