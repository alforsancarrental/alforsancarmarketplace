import { getCurrentUser, saveSession, signOut } from '../auth.js';
import { escapeHTML, formatNumber, showToast } from '../utils.js';
import { applyLanguage, initLanguageSwitcher } from '../i18n.js';

initLanguageSwitcher({ dashboard: true });
applyLanguage();

const STORAGE_KEY = 'alforsan_submissions';
const user = getCurrentUser();

function loadProfile() {
  if (user) {
    document.getElementById('dealer-title').textContent = user.companyName || `${user.fullName} — Dealer Portal`;
    document.getElementById('dp-company').value = user.companyName || '';
    document.getElementById('dp-licence').value = user.tradeLicence || '';
    document.getElementById('dp-city').value = user.city || 'Dubai';

    const verified = user.verificationStatus === 'verified';
    document.getElementById('dkpi-status').textContent = verified ? 'Verified' : 'Pending Review';
    document.getElementById('dealer-badge').textContent = verified ? '✓ Verified Dealer' : 'Trade Licence Pending';
  }
}

function getFleet() {
  const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  return all;
}

function saveFleet(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function getStatusClass(status = '') {
  const s = status.toLowerCase();
  if (s.includes('pending') || s.includes('review')) return 'status-pending';
  if (s.includes('publish') || s.includes('approv')) return 'status-published';
  if (s.includes('reject') || s.includes('suspend')) return 'status-rejected';
  if (s.includes('sold')) return 'status-sold';
  return 'status-draft';
}

function renderFleet() {
  const fleet = getFleet();
  document.getElementById('dkpi-total').textContent = fleet.length;
  document.getElementById('dkpi-pending').textContent = fleet.filter((x) => x.status.toLowerCase().includes('pending')).length;
  document.getElementById('dkpi-published').textContent = fleet.filter((x) => x.status.toLowerCase().includes('publish')).length;

  const tbody = document.getElementById('dealer-fleet-body');
  if (fleet.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:2rem;">No vehicles in showroom inventory yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = fleet
    .map(
      (item, idx) => `
      <tr>
        <td><strong>${escapeHTML(item.id)}</strong></td>
        <td>${escapeHTML(`${item.year} ${item.make} ${item.model}`)}</td>
        <td>${escapeHTML(item.currency || 'AED')} ${formatNumber(item.price)}</td>
        <td>${escapeHTML(item.city || 'UAE')}</td>
        <td><span class="status-pill ${getStatusClass(item.status)}">${escapeHTML(item.status)}</span></td>
        <td>
          <div class="action-row">
            <button class="btn btn-outline btn-sm" data-action="price" data-idx="${idx}">Update Price</button>
            ${item.status === 'Published' ? `<button class="btn btn-dark btn-sm" data-action="sold" data-idx="${idx}">Mark Sold</button>` : ''}
            <button class="btn btn-outline btn-sm" style="color:var(--color-danger);" data-action="delete" data-idx="${idx}">Remove</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      const list = getFleet();
      if (btn.dataset.action === 'price') {
        const next = prompt('New asking price:', list[idx].price);
        if (next && !isNaN(Number(next)) && Number(next) > 0) {
          list[idx].price = Number(next);
          saveFleet(list);
          showToast('Fleet price updated.');
        }
      } else if (btn.dataset.action === 'sold') {
        list[idx].status = 'Sold';
        saveFleet(list);
        showToast('Marked as Sold.');
      } else if (btn.dataset.action === 'delete') {
        list.splice(idx, 1);
        saveFleet(list);
        showToast('Vehicle removed from fleet.');
      }
      renderFleet();
    });
  });
}

document.getElementById('dealer-profile-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const updated = {
    ...(user || { id: `DLR-${Date.now()}`, role: 'dealer', fullName: 'Dealer' }),
    companyName: document.getElementById('dp-company').value.trim(),
    tradeLicence: document.getElementById('dp-licence').value.trim(),
    city: document.getElementById('dp-city').value.trim(),
  };
  saveSession(updated);
  showToast('Dealer business profile saved.');
  loadProfile();
});

document.getElementById('download-csv-template').addEventListener('click', () => {
  const sample = 'make,model,year,price,currency,city\nToyota,Camry Grande,2024,132000,AED,Dubai\nAudi,Q8 S-Line,2023,315000,AED,Sharjah\n';
  const blob = new Blob([sample], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'alforsan-bulk-template.csv';
  a.click();
});

document.getElementById('process-csv-btn').addEventListener('click', () => {
  const input = document.getElementById('bulk-csv-input');
  const file = input.files?.[0];
  if (!file) {
    showToast('Please select a CSV file first.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const lines = String(reader.result || '').trim().split(/\r?\n/).slice(1);
    const fleet = getFleet();
    let added = 0;

    lines.forEach((line) => {
      const [make, model, year, price, currency, city] = line.split(',').map((s) => s?.trim());
      if (!make || !model || !year || !price) return;
      fleet.unshift({
        id: `BULK-${Date.now()}-${added}`,
        status: 'Pending Review',
        make,
        model,
        year: Number(year),
        price: Number(price),
        currency: currency || 'AED',
        city: city || 'Dubai',
        sellerType: 'dealer',
        adminFeedback: 'Bulk CSV submission awaiting admin review.',
      });
      added++;
    });

    saveFleet(fleet);
    input.value = '';
    showToast(`Uploaded ${added} vehicle${added === 1 ? '' : 's'} as Pending Review.`);
    renderFleet();
  };
  reader.readAsText(file);
});

document.getElementById('logout-btn')?.addEventListener('click', async () => {
  await signOut();
  window.location.href = '../login.html';
});

loadProfile();
renderFleet();