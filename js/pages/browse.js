import { VEHICLE_CATEGORIES } from '../config.js';
import { renderNavbar, renderFooter } from '../components.js';
import { getPublishedVehicles } from '../vehicle-store.js';
import { escapeHTML, formatNumber, formatPrice, getFavourites, toggleFavourite, showToast } from '../utils.js';
import { getLang } from '../i18n.js';

renderNavbar('browse');
renderFooter();

const categorySelect = document.getElementById('f-category');
function populateCategoryOptions() {
  const selected = categorySelect.value;
  categorySelect.querySelectorAll('option:not(:first-child)').forEach((option) => option.remove());
  VEHICLE_CATEGORIES.forEach((cat) => {
    const opt = document.createElement('option');
    opt.value = cat.id;
    opt.textContent = getLang() === 'ar' ? cat.nameAr : cat.name;
    categorySelect.appendChild(opt);
  });
  categorySelect.value = selected;
}

populateCategoryOptions();

const params = new URLSearchParams(window.location.search);
const fields = {
  q: document.getElementById('f-q'),
  category: document.getElementById('f-category'),
  maxPrice: document.getElementById('f-maxPrice'),
  minYear: document.getElementById('f-minYear'),
  maxMileage: document.getElementById('f-maxMileage'),
  fuel: document.getElementById('f-fuel'),
  sellerType: document.getElementById('f-sellerType'),
  location: document.getElementById('f-location'),
  featured: document.getElementById('f-featured'),
  sort: document.getElementById('f-sort'),
};

if (params.get('q')) fields.q.value = params.get('q');
if (params.get('category')) fields.category.value = params.get('category');
if (params.get('maxPrice')) fields.maxPrice.value = params.get('maxPrice');
if (params.get('minYear')) fields.minYear.value = params.get('minYear');
if (params.get('maxMileage')) fields.maxMileage.value = params.get('maxMileage');
if (params.get('location')) fields.location.value = params.get('location');
if (params.get('featured') === 'true') fields.featured.checked = true;
if (params.get('sort')) fields.sort.value = params.get('sort');

function createVehicleCard(car) {
  const isFav = getFavourites().includes(car.id);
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

function applyFilters() {
  const allVehicles = getPublishedVehicles();
  const q = fields.q.value.trim().toLowerCase();
  const cat = fields.category.value;
  const maxPrice = Number(fields.maxPrice.value) || Infinity;
  const minYear = Number(fields.minYear.value) || 0;
  const maxMileage = Number(fields.maxMileage.value) || Infinity;
  const fuel = fields.fuel.value;
  const sellerType = fields.sellerType.value;
  const location = fields.location.value.trim().toLowerCase();
  const featuredOnly = fields.featured.checked;
  const sort = fields.sort.value;

  const filtered = allVehicles.filter((c) => {
    const text = `${c.make} ${c.model} ${c.year} ${c.category}`.toLowerCase();
    if (q && !text.includes(q)) return false;
    if (cat && c.category !== cat) return false;
    if (c.priceAED > maxPrice) return false;
    if (c.year < minYear) return false;
    if (c.mileage > maxMileage) return false;
    if (fuel && c.fuel !== fuel) return false;
    if (sellerType && c.sellerType !== sellerType) return false;
    if (location && !c.location.toLowerCase().includes(location)) return false;
    if (featuredOnly && !c.featured) return false;
    return true;
  });

  if (sort === 'price-asc') filtered.sort((a, b) => a.priceAED - b.priceAED);
  else if (sort === 'price-desc') filtered.sort((a, b) => b.priceAED - a.priceAED);
  else if (sort === 'mileage-asc') filtered.sort((a, b) => a.mileage - b.mileage);
  else if (sort === 'year-desc') filtered.sort((a, b) => b.year - a.year);

  const countEl = document.getElementById('results-count');
  const grid = document.getElementById('browse-grid');
  countEl.textContent = `${filtered.length} Vehicle${filtered.length === 1 ? '' : 's'} Found`;

  if (filtered.length === 0) {
    grid.className = '';
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No vehicles match your filters</h3>
        <p style="color: var(--color-text-muted); margin-top: 0.4rem;">Try widening your price range, year, or clearing your search keywords.</p>
      </div>
    `;
    return;
  }

  grid.className = 'grid-3';
  grid.innerHTML = filtered.map(createVehicleCard).join('');

  grid.querySelectorAll('[data-fav-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const added = toggleFavourite(btn.dataset.favId);
      btn.classList.toggle('active', added);
      btn.textContent = added ? '♥' : '♡';
      showToast(added ? 'Saved to favourites' : 'Removed from favourites');
    });
  });
}

document.getElementById('filters-form').addEventListener('submit', (e) => {
  e.preventDefault();
  applyFilters();
});
fields.sort.addEventListener('change', applyFilters);

document.getElementById('reset-filters').addEventListener('click', () => {
  document.getElementById('filters-form').reset();
  window.history.replaceState({}, '', 'browse.html');
  applyFilters();
});

window.addEventListener('currencyChanged', applyFilters);
window.addEventListener('langChanged', populateCategoryOptions);
applyFilters();