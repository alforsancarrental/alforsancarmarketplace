import { signOut } from '../auth.js';
import { escapeHTML, formatNumber, showToast } from '../utils.js';
import { applyLanguage, initLanguageSwitcher } from '../i18n.js';

initLanguageSwitcher({ dashboard: true });
applyLanguage();

const STORAGE_KEY = 'alforsan_submissions';

function getQueue() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveQueue(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function getStatusClass(status = '') {
  const s = status.toLowerCase();
  if (s.includes('pending') || s.includes('review') || s.includes('info')) return 'status-pending';
  if (s.includes('publish') || s.includes('approv')) return 'status-published';
  if (s.includes('reject') || s.includes('suspend')) return 'status-rejected';
  if (s.includes('sold')) return 'status-sold';
  return 'status-draft';
}

function renderAdmin() {
  const all = getQueue();
  const filterVal = document.getElementById('admin-status-filter').value;

  document.getElementById('akpi-total').textContent = all.length;
  document.getElementById('akpi-pending').textContent = all.filter((x) =>
    x.status.toLowerCase().includes('pending')
  ).length;
  document.getElementById('akpi-published').textContent = all.filter((x) =>
    x.status.toLowerCase().includes('publish')
  ).length;
  document.getElementById('akpi-flagged').textContent = all.filter((x) => {
    const st = x.status.toLowerCase();
    return st.includes('reject') || st.includes('suspend');
  }).length;

  const visible =
    filterVal === 'all' ? all : all.filter((item) => item.status === filterVal);

  const tbody = document.getElementById('admin-queue-body');
  if (visible.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem;">No listings in this status queue.</td></tr>`;
    return;
  }

  tbody.innerHTML = visible
    .map((item) => {
      const realIndex = all.findIndex((x) => x.id === item.id);
      return `
        <tr>
          <td><strong>${escapeHTML(item.id)}</strong></td>
          <td>
            <div><strong>${escapeHTML(`${item.year} ${item.make} ${item.model}`)}</strong></div>
            <div style="font-size:0.8rem; color:var(--color-text-muted);">${escapeHTML(item.sellerName || 'Seller')} (${escapeHTML(item.sellerType || 'private')})</div>
          </td>
          <td>${escapeHTML(item.currency || 'AED')} ${formatNumber(item.price)}</td>
          <td style="font-size:0.82rem;">
            <div>📷 ${Number(item.photoCount || 0)} photos</div>
            <div>🔒 ${Number(item.docCount || 0)} private docs</div>
          </td>
          <td>
            <span class="status-pill ${getStatusClass(item.status)}">${escapeHTML(item.status)}</span>
            ${item.featured ? '<div style="margin-top:0.3rem;"><span class="badge badge-gold">Featured</span></div>' : ''}
          </td>
          <td style="min-width:210px;">
            <input
              type="text"
              class="note-input"
              data-idx="${realIndex}"
              value="${escapeHTML(item.adminFeedback || '')}"
              placeholder="Feedback / internal note..."
              style="width:100%; padding:0.45rem 0.6rem; border:1px solid var(--color-border); border-radius:6px; font-size:0.84rem;"
            />
          </td>
          <td>
            <div class="action-row">
              <button class="btn btn-gold btn-sm" data-decision="Published" data-idx="${realIndex}">Approve & Publish</button>
              <button class="btn btn-outline btn-sm" data-decision="Additional Information Required" data-idx="${realIndex}">Request Info</button>
              <button class="btn btn-outline btn-sm" style="color:var(--color-danger);" data-decision="Rejected" data-idx="${realIndex}">Reject</button>
              <button class="btn btn-outline btn-sm" data-decision="Suspended" data-idx="${realIndex}">Suspend</button>
              <button class="btn btn-dark btn-sm" data-decision="toggle-featured" data-idx="${realIndex}">
                ${item.featured ? 'Unfeature' : 'Feature'}
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  tbody.querySelectorAll('.note-input').forEach((input) => {
    input.addEventListener('change', (e) => {
      const idx = Number(e.target.dataset.idx);
      const list = getQueue();
      list[idx].adminFeedback = e.target.value;
      saveQueue(list);
      showToast('Review note saved.');
    });
  });

  tbody.querySelectorAll('[data-decision]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      const decision = btn.dataset.decision;
      const list = getQueue();
      const rowInput = tbody.querySelector(`.note-input[data-idx="${idx}"]`);
      if (rowInput) list[idx].adminFeedback = rowInput.value;

      if (decision === 'toggle-featured') {
        list[idx].featured = !list[idx].featured;
        showToast(list[idx].featured ? 'Listing marked as Featured.' : 'Featured badge removed.');
      } else {
        list[idx].status = decision;
        if (!list[idx].adminFeedback) {
          list[idx].adminFeedback = `Status updated to ${decision} by Admin.`;
        }
        showToast(`Listing ${list[idx].id} set to ${decision}.`);
      }

      saveQueue(list);
      renderAdmin();
    });
  });
}

document.getElementById('admin-status-filter').addEventListener('change', renderAdmin);

document.getElementById('logout-btn')?.addEventListener('click', async () => {
  await signOut();
  window.location.href = '../login.html';
});

renderAdmin();