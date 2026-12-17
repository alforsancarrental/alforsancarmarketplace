import { APP_CONFIG, VEHICLE_CATEGORIES } from '../config.js';
import { renderNavbar, renderFooter } from '../components.js';
import { getPublishedVehicles } from '../vehicle-store.js';
import { getLang } from '../i18n.js';
import { escapeHTML, formatNumber, formatPrice, getFavourites, toggleFavourite, showToast } from '../utils.js';

renderNavbar('home');
renderFooter();

const whatsappCta = document.getElementById('whatsapp-cta');
if (whatsappCta) {
  whatsappCta.href = `https://wa.me/${APP_CONFIG.whatsappNumber}`;
}

function renderCategories() {
  const grid = document.getElementById('categories-grid');
  if (!grid) return;

  const isAr = getLang() === 'ar';
  grid.innerHTML = VEHICLE_CATEGORIES.map(
    (cat) => `
      <a href="browse.html?category=${encodeURIComponent(cat.id)}" class="category-card">
        <img class="category-image" src="${escapeHTML(cat.image)}" alt="${escapeHTML(isAr ? cat.nameAr : cat.name)}" loading="lazy" />
        <div class="category-shade"></div>
        <div class="category-content">
          <span class="category-name">${escapeHTML(isAr ? cat.nameAr : cat.name)}</span>
        </div>
        <span class="category-arrow" aria-hidden="true">→</span>
      </a>
    `
  ).join('');
}

function createVehicleCard(car) {
  const favs = getFavourites();
  const isFav = favs.includes(car.id);

  return `
    <article class="car-card">
      <div class="car-card-media">
        <a href="vehicle.html?id=${encodeURIComponent(car.id)}">
          <img src="${escapeHTML(car.image)}" alt="${escapeHTML(`${car.year} ${car.make} ${car.model}`)}" loading="lazy" />
        </a>
        <div class="car-card-badges">
          ${car.featured ? '<span class="badge badge-gold">Featured</span>' : ''}
          <span class="badge badge-dark">${escapeHTML(car.sellerType === 'dealer' ? 'Dealer' : 'Private')}</span>
        </div>
        <button type="button" class="fav-btn ${isFav ? 'active' : ''}" data-fav-id="${escapeHTML(car.id)}" aria-label="Save to favourites">
          ${isFav ? '♥' : '♡'}
        </button>
      </div>
      <div class="car-card-body">
        <div class="car-card-price">${formatPrice(car.priceAED)}</div>
        <a href="vehicle.html?id=${encodeURIComponent(car.id)}">
          <h3 class="car-card-title">${escapeHTML(`${car.year} ${car.make} ${car.model}`)}</h3>
        </a>
        <div class="car-card-specs">
          <span>${formatNumber(car.mileage)} km</span>
          <span>• ${escapeHTML(car.fuel)}</span>
          <span>• ${escapeHTML(car.transmission)}</span>
        </div>
        <div class="car-card-footer">
          <span>${escapeHTML(car.location)}</span>
          ${car.verified ? '<span class="badge badge-verified">✓ Verified</span>' : '<span>Standard</span>'}
        </div>
      </div>
    </article>
  `;
}

function renderVehicles() {
  const vehicles = getPublishedVehicles();
  const featuredGrid = document.getElementById('featured-grid');
  const latestGrid = document.getElementById('latest-grid');

  const featuredList = vehicles.filter((c) => c.featured);
  if (featuredGrid) {
    featuredGrid.innerHTML = (featuredList.length ? featuredList : vehicles.slice(0, 3))
      .map(createVehicleCard)
      .join('');
  }
  if (latestGrid) {
    latestGrid.innerHTML = vehicles.slice(0, 6).map(createVehicleCard).join('');
  }

  document.querySelectorAll('[data-fav-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.favId;
      const added = toggleFavourite(id);
      btn.classList.toggle('active', added);
      btn.textContent = added ? '♥' : '♡';
      showToast(added ? 'Saved to favourites' : 'Removed from favourites');
    });
  });
}

document.getElementById('hero-search-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const params = new URLSearchParams();
  const q = document.getElementById('s-query').value.trim();
  const price = document.getElementById('s-price').value;
  const year = document.getElementById('s-year').value;
  const mileage = document.getElementById('s-mileage').value;
  const location = document.getElementById('s-location').value.trim();

  if (q) params.set('q', q);
  if (price) params.set('maxPrice', price);
  if (year) params.set('minYear', year);
  if (mileage) params.set('maxMileage', mileage);
  if (location) params.set('location', location);

  window.location.href = `browse.html?${params.toString()}`;
});

window.addEventListener('currencyChanged', renderVehicles);
window.addEventListener('langChanged', renderCategories);

renderCategories();
renderVehicles();