import { APP_CONFIG } from '../config.js';
import { renderNavbar, renderFooter } from '../components.js';
import { getPublishedVehicles } from '../vehicle-store.js';
import { escapeHTML, formatNumber, formatPrice, getFavourites, toggleFavourite, showToast } from '../utils.js';
import { getLang } from '../i18n.js';

renderNavbar('browse');
renderFooter();

const ENQUIRY_KEY = 'alforsan_buyer_enquiries';
const params = new URLSearchParams(window.location.search);
const id = params.get('id');
const vehicles = getPublishedVehicles();
const car = vehicles.find((v) => v.id === id) || vehicles[0];

function renderVehicle() {
  document.title = `${car.year} ${car.make} ${car.model} | ALFORSAN`;
  document.getElementById('bc-title').textContent = `${car.year} ${car.make} ${car.model}`;
  const isFav = getFavourites().includes(car.id);
  const isArabic = getLang() === 'ar';
  const favouriteLabel = isArabic
    ? isFav ? '♥ تم الحفظ في المفضلة' : '♡ أضف إلى المفضلة'
    : isFav ? '♥ Saved in Favourites' : '♡ Save to Favourites';

  const enquiryText = getLang() === 'ar'
    ? `مرحباً، أنا مهتم بسيارة ${car.year} ${car.make} ${car.model} (المرجع: ${car.id}) على منصة الفرسان.`
    : `Hi, I'm interested in the ${car.year} ${car.make} ${car.model} (Ref: ${car.id}) on ALFORSAN.`;
  const waText = encodeURIComponent(enquiryText);
  const origCurrency = car.askingCurrency || 'AED';
  const origAmount = car.askingPrice || car.priceAED;

  document.getElementById('vehicle-content').innerHTML = `
    <div class="vehicle-layout">
      <div>
        <div class="gallery-card" style="margin-bottom: 1.5rem;">
          <img class="gallery-main" src="${escapeHTML(car.image)}" alt="${escapeHTML(`${car.year} ${car.make} ${car.model}`)}" />
        </div>

        <div class="panel-card">
          <h3>Vehicle Specifications</h3>
          <div class="specs-grid">
            <div class="spec-item"><div class="spec-label">Make & Model</div><div class="spec-value">${escapeHTML(`${car.make} ${car.model}`)}</div></div>
            <div class="spec-item"><div class="spec-label">Model Year</div><div class="spec-value">${car.year}</div></div>
            <div class="spec-item"><div class="spec-label">Mileage</div><div class="spec-value">${formatNumber(car.mileage)} km</div></div>
            <div class="spec-item"><div class="spec-label">Fuel Type</div><div class="spec-value">${escapeHTML(car.fuel)}</div></div>
            <div class="spec-item"><div class="spec-label">Transmission</div><div class="spec-value">${escapeHTML(car.transmission)}</div></div>
            <div class="spec-item"><div class="spec-label">Condition</div><div class="spec-value">${escapeHTML(car.condition)}</div></div>
            <div class="spec-item"><div class="spec-label">Location</div><div class="spec-value">${escapeHTML(car.location)}</div></div>
            <div class="spec-item"><div class="spec-label">Ad Reference</div><div class="spec-value">${escapeHTML(car.id)}</div></div>
          </div>
        </div>
      </div>

      <aside>
        <div class="panel-card">
          <div style="display:flex; gap:0.4rem; margin-bottom:0.5rem;">
            ${car.featured ? '<span class="badge badge-gold">Featured</span>' : ''}
            <span class="badge badge-dark">${escapeHTML(car.sellerType === 'dealer' ? 'Dealer' : 'Private Seller')}</span>
          </div>
          <h1>${escapeHTML(`${car.year} ${car.make} ${car.model}`)}</h1>
          <div class="price-box">${formatPrice(car.priceAED)}</div>
          <p style="font-size: 0.82rem; color: var(--color-text-muted);">
            Seller's asking price: ${escapeHTML(origCurrency)} ${formatNumber(origAmount)} • Displayed currency is an approximate conversion.
          </p>

          <div class="seller-meta">
            <div>
              <strong>${escapeHTML(car.sellerName)}</strong>
              <div style="font-size:0.8rem; color:var(--color-text-muted);">${escapeHTML(car.location)}</div>
            </div>
            ${car.verified ? '<span class="badge badge-verified">✓ Verified</span>' : '<span class="badge">Unverified</span>'}
          </div>

          <div class="action-stack">
            <a href="https://wa.me/${APP_CONFIG.whatsappNumber}?text=${waText}" target="_blank" rel="noopener" class="btn btn-gold">
              WhatsApp Seller
            </a>
            <button type="button" class="btn btn-outline" id="detail-fav-btn">
              ${favouriteLabel}
            </button>
            <button type="button" class="btn btn-outline btn-sm" id="report-btn" style="color: var(--color-danger);">
              ⚑ Report Listing
            </button>
          </div>
        </div>

        <div class="panel-card">
          <h3>Send Enquiry</h3>
          <form class="enquiry-form" id="enquiry-form">
            <input type="text" id="enq-name" placeholder="Your Full Name" required />
            <input type="email" id="enq-email" placeholder="Your Email Address" required />
            <input type="tel" id="enq-phone" placeholder="Mobile / WhatsApp Number" required />
            <textarea id="enq-msg" rows="3" placeholder="I am interested in this vehicle. Is it still available?" required></textarea>
            <button type="submit" class="btn btn-dark">Send Message</button>
          </form>
        </div>
      </aside>
    </div>
  `;

  document.getElementById('detail-fav-btn')?.addEventListener('click', (e) => {
    const added = toggleFavourite(car.id);
    e.currentTarget.textContent = getLang() === 'ar'
      ? added ? '♥ تم الحفظ في المفضلة' : '♡ أضف إلى المفضلة'
      : added ? '♥ Saved in Favourites' : '♡ Save to Favourites';
    showToast(added ? 'Saved to favourites' : 'Removed from favourites');
  });

  document.getElementById('report-btn')?.addEventListener('click', () => {
    showToast(`Listing ${car.id} flagged for admin review.`);
  });

  document.getElementById('enquiry-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const messageText = document.getElementById('enq-msg').value.trim();
    const savedEnquiries = JSON.parse(localStorage.getItem(ENQUIRY_KEY) || '[]');
    savedEnquiries.unshift({
      date: new Date().toLocaleDateString('en-GB'),
      vehicle: `${car.year} ${car.make} ${car.model} (${car.id})`,
      message: messageText,
      status: 'Sent',
    });
    localStorage.setItem(ENQUIRY_KEY, JSON.stringify(savedEnquiries));
    showToast('Enquiry sent and saved to your history!');
    e.target.reset();
  });
}

function renderSimilar() {
  const similar = vehicles.filter((v) => v.id !== car.id).slice(0, 3);
  document.getElementById('similar-grid').innerHTML = similar
    .map(
      (v) => `
      <article class="car-card">
        <div class="car-card-media">
          <a href="vehicle.html?id=${encodeURIComponent(v.id)}">
            <img src="${escapeHTML(v.image)}" alt="${escapeHTML(`${v.year} ${v.make} ${v.model}`)}" loading="lazy" />
          </a>
        </div>
        <div class="car-card-body">
          <div class="car-card-price">${formatPrice(v.priceAED)}</div>
          <a href="vehicle.html?id=${encodeURIComponent(v.id)}">
            <h3 class="car-card-title">${escapeHTML(`${v.year} ${v.make} ${v.model}`)}</h3>
          </a>
          <div class="car-card-footer">
            <span>${formatNumber(v.mileage)} km</span>
            <span>${escapeHTML(v.location)}</span>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

window.addEventListener('currencyChanged', () => {
  renderVehicle();
  renderSimilar();
});
window.addEventListener('langChanged', () => {
  const isArabic = getLang() === 'ar';
  const saved = getFavourites().includes(car.id);
  const favouriteButton = document.getElementById('detail-fav-btn');
  if (favouriteButton) {
    favouriteButton.textContent = isArabic
      ? saved ? '♥ تم الحفظ في المفضلة' : '♡ أضف إلى المفضلة'
      : saved ? '♥ Saved in Favourites' : '♡ Save to Favourites';
  }

  const whatsappLink = document.querySelector('.action-stack a.btn-gold');
  if (whatsappLink) {
    const message = isArabic
      ? `مرحباً، أنا مهتم بسيارة ${car.year} ${car.make} ${car.model} (المرجع: ${car.id}) على منصة الفرسان.`
      : `Hi, I'm interested in the ${car.year} ${car.make} ${car.model} (Ref: ${car.id}) on ALFORSAN.`;
    whatsappLink.href = `https://wa.me/${APP_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }
});

renderVehicle();
renderSimilar();