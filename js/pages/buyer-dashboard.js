import { getCurrentUser, saveSession, signOut } from '../auth.js';
import { DEMO_VEHICLES } from '../mock-data.js';
import { escapeHTML, formatNumber, formatPrice, getCurrency, setCurrency, getFavourites, toggleFavourite, showToast } from '../utils.js';
import { applyLanguage, initLanguageSwitcher } from '../i18n.js';

initLanguageSwitcher({ dashboard: true });
applyLanguage();

const ENQUIRY_KEY = 'alforsan_buyer_enquiries';
const user = getCurrentUser();

function loadBuyerProfile() {
  if (user?.fullName) {
    document.getElementById('buyer-greeting').textContent = `Welcome, ${user.fullName}`;
    document.getElementById('bp-name').value = user.fullName || '';
    document.getElementById('bp-phone').value = user.phone || '';
  }
  const curr = getCurrency();
  document.getElementById('bp-currency').value = curr;
  document.getElementById('bkpi-currency').textContent = curr;
}

function getEnquiries() {
  return JSON.parse(localStorage.getItem(ENQUIRY_KEY) || '[]');
}

function saveEnquiries(list) {
  localStorage.setItem(ENQUIRY_KEY, JSON.stringify(list));
}

function populateVehicleDropdown() {
  const sel = document.getElementById('beq-vehicle');
  sel.innerHTML = DEMO_VEHICLES.map(
    (v) => `<option value="${escapeHTML(`${v.year} ${v.make} ${v.model} (${v.id})`)}">${escapeHTML(`${v.year} ${v.make} ${v.model}`)}</option>`
  ).join('');
}

function renderSavedAndCompare() {
  const favIds = getFavourites();
  const savedCars = DEMO_VEHICLES.filter((v) => favIds.includes(v.id));
  const comparedCars = savedCars.slice(0, 3);

  document.getElementById('bkpi-favs').textContent = savedCars.length;
  document.getElementById('bkpi-compare').textContent = comparedCars.length;

  const tbody = document.getElementById('buyer-favs-body');
  if (savedCars.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:2rem;">No saved favourites yet. Click the heart icon on any car in <a href="../browse.html" style="color:var(--color-gold-dark); font-weight:700;">Browse Cars</a> to save it here.</td></tr>`;
  } else {
    tbody.innerHTML = savedCars
      .map(
        (car) => `
        <tr>
          <td><a href="../vehicle.html?id=${encodeURIComponent(car.id)}" style="font-weight:700;">${escapeHTML(`${car.year} ${car.make} ${car.model}`)}</a></td>
          <td style="font-weight:700; color:var(--color-gold-dark);">${formatPrice(car.priceAED)}</td>
          <td>${formatNumber(car.mileage)} km</td>
          <td>${escapeHTML(car.location)}</td>
          <td>${escapeHTML(car.sellerName)}</td>
          <td>
            <div class="action-row">
              <a href="../vehicle.html?id=${encodeURIComponent(car.id)}" class="btn btn-outline btn-sm">View</a>
              <button class="btn btn-outline btn-sm" style="color:var(--color-danger);" data-remove-fav="${escapeHTML(car.id)}">Remove</button>
            </div>
          </td>
        </tr>
      `
      )
      .join('');

    tbody.querySelectorAll('[data-remove-fav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleFavourite(btn.dataset.removeFav);
        showToast('Removed from saved favourites.');
        renderSavedAndCompare();
      });
    });
  }

  const compareBox = document.getElementById('buyer-compare-container');
  if (comparedCars.length === 0) {
    compareBox.innerHTML = `<p style="color:var(--color-text-muted); font-size:0.9rem;">Save up to 3 vehicles to compare price, year, mileage, and specs side-by-side.</p>`;
    return;
  }

  const rows = [
    { label: 'Price', fn: (c) => `<strong>${formatPrice(c.priceAED)}</strong>` },
    { label: 'Model Year', fn: (c) => c.year },
    { label: 'Mileage', fn: (c) => `${formatNumber(c.mileage)} km` },
    { label: 'Fuel Type', fn: (c) => escapeHTML(c.fuel) },
    { label: 'Transmission', fn: (c) => escapeHTML(c.transmission) },
    { label: 'Seller', fn: (c) => `${escapeHTML(c.sellerName)} (${c.verified ? 'Verified' : 'Standard'})` },
    { label: 'Location', fn: (c) => escapeHTML(c.location) },
  ];

  compareBox.innerHTML = `
    <table class="dash-table">
      <thead>
        <tr>
          <th>Specification</th>
          ${comparedCars.map((c) => `<th>${escapeHTML(`${c.year} ${c.make} ${c.model}`)}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            (r) => `
          <tr>
            <td><strong>${r.label}</strong></td>
            ${comparedCars.map((c) => `<td>${r.fn(c)}</td>`).join('')}
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>
  `;
}

function renderEnquiries() {
  const list = getEnquiries();
  document.getElementById('bkpi-enquiries').textContent = list.length;

  const tbody = document.getElementById('buyer-enquiries-body');
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:1.5rem; color:var(--color-text-muted);">No enquiries logged yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = list
    .map(
      (enq) => `
      <tr>
        <td style="font-size:0.82rem; color:var(--color-text-muted);">${escapeHTML(enq.date)}</td>
        <td><strong>${escapeHTML(enq.vehicle)}</strong></td>
        <td>${escapeHTML(enq.message)}</td>
        <td><span class="status-pill status-pending">${escapeHTML(enq.status)}</span></td>
      </tr>
    `
    )
    .join('');
}

document.getElementById('buyer-enquiry-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const vehicle = document.getElementById('beq-vehicle').value;
  const message = document.getElementById('beq-message').value.trim();
  const list = getEnquiries();
  list.unshift({
    date: new Date().toLocaleDateString('en-GB'),
    vehicle,
    message,
    status: 'Sent',
  });
  saveEnquiries(list);
  document.getElementById('beq-message').value = '';
  showToast('Enquiry logged to your history.');
  renderEnquiries();
});

document.getElementById('buyer-profile-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const nextCurr = document.getElementById('bp-currency').value;
  setCurrency(nextCurr);
  const updated = {
    ...(user || { id: `BUY-${Date.now()}`, role: 'buyer' }),
    fullName: document.getElementById('bp-name').value.trim() || 'Buyer',
    phone: document.getElementById('bp-phone').value.trim(),
  };
  saveSession(updated);
  showToast('Buyer profile & currency saved.');
  loadBuyerProfile();
  renderSavedAndCompare();
});

document.getElementById('logout-btn')?.addEventListener('click', async () => {
  await signOut();
  window.location.href = '../login.html';
});

loadBuyerProfile();
populateVehicleDropdown();
renderSavedAndCompare();
renderEnquiries();