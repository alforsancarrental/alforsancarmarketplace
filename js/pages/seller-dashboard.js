import { getCurrentUser, signOut } from '../auth.js';
import { escapeHTML, formatNumber, showToast } from '../utils.js';
import { applyLanguage, initLanguageSwitcher } from '../i18n.js';

const STORAGE_KEY = 'alforsan_submissions';

initLanguageSwitcher({ dashboard: true });
applyLanguage();

const user = getCurrentUser();
if (user?.fullName) {
  document.getElementById('seller-greeting').textContent = `Welcome, ${user.fullName}`;
}

function getSubmissions() {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  if (saved.length > 0) return saved;

  // Starter demo listing so the dashboard looks populated immediately
  const starter = [
    {
      id: 'SUB-DEMO-101',
      status: 'Pending Review',
      make: 'Nissan',
      model: 'Patrol LE Platinum',
      year: 2024,
      price: 295000,
      currency: 'AED',
      adminFeedback: 'Awaiting ownership document review.',
    },
    {
      id: 'SUB-DEMO-102',
      status: 'Published',
      make: 'Mercedes-Benz',
      model: 'E300 AMG',
      year: 2023,
      price: 245000,
      currency: 'AED',
      adminFeedback: 'Approved and live on marketplace.',
    },
  ];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(starter));
  return starter;
}

function saveSubmissions(list) {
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

function renderDashboard() {
  const list = getSubmissions();

  document.getElementById('kpi-total').textContent = list.length;
  document.getElementById('kpi-pending').textContent = list.filter((x) =>
    x.status.toLowerCase().includes('pending')
  ).length;
  document.getElementById('kpi-published').textContent = list.filter((x) =>
    x.status.toLowerCase().includes('publish')
  ).length;
  document.getElementById('kpi-sold').textContent = list.filter((x) =>
    x.status.toLowerCase().includes('sold')
  ).length;

  const tbody = document.getElementById('seller-listings-body');
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:2rem;">No vehicles submitted yet. Click <strong>+ Sell Another Car</strong> to start.</td></tr>`;
    return;
  }

  tbody.innerHTML = list
    .map(
      (item, index) => `
      <tr>
        <td><strong>${escapeHTML(item.id)}</strong></td>
        <td>${escapeHTML(`${item.year} ${item.make} ${item.model}`)}</td>
        <td>${escapeHTML(item.currency || 'AED')} ${formatNumber(item.price)}</td>
        <td><span class="status-pill ${getStatusClass(item.status)}">${escapeHTML(item.status)}</span></td>
        <td style="color: var(--color-text-muted); font-size:0.84rem;">${escapeHTML(item.adminFeedback || '—')}</td>
        <td>
          <div class="action-row">
            <button class="btn btn-outline btn-sm" data-action="price" data-idx="${index}">Edit Price</button>
            ${
              item.status === 'Draft'
                ? `<button class="btn btn-gold btn-sm" data-action="submit" data-idx="${index}">Submit Review</button>`
                : ''
            }
            ${
              item.status === 'Published'
                ? `<button class="btn btn-dark btn-sm" data-action="sold" data-idx="${index}">Mark Sold</button>`
                : ''
            }
            <button class="btn btn-outline btn-sm" style="color: var(--color-danger);" data-action="delete" data-idx="${index}">Delete</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      const action = btn.dataset.action;
      const items = getSubmissions();

      if (action === 'price') {
        const nextPrice = prompt('Enter new asking price:', items[idx].price);
        if (nextPrice && !isNaN(Number(nextPrice)) && Number(nextPrice) > 0) {
          items[idx].price = Number(nextPrice);
          saveSubmissions(items);
          showToast('Asking price updated.');
        }
      } else if (action === 'submit') {
        // Sellers can only send to Pending Review, never directly Publish
        items[idx].status = 'Pending Review';
        items[idx].adminFeedback = 'Submitted for administrator review.';
        saveSubmissions(items);
        showToast('Listing sent to Admin for review.');
      } else if (action === 'sold') {
        items[idx].status = 'Sold';
        saveSubmissions(items);
        showToast('Vehicle marked as Sold.');
      } else if (action === 'delete') {
        items.splice(idx, 1);
        saveSubmissions(items);
        showToast('Listing removed.');
      }
      renderDashboard();
    });
  });
}

document.getElementById('logout-btn')?.addEventListener('click', async () => {
  await signOut();
  window.location.href = '../login.html';
});

renderDashboard();