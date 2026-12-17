import { VEHICLE_CATEGORIES } from '../config.js';
import { renderNavbar, renderFooter } from '../components.js';
import { escapeHTML, showToast } from '../utils.js';
import { getCurrentUser } from '../auth.js';
import { getLang } from '../i18n.js';

renderNavbar('sell');
renderFooter();

const user = getCurrentUser();

if (!user) {
  window.location.replace('register.html?role=seller&redirect=sell.html');
} else if (user.role !== 'seller' && user.role !== 'dealer') {
  document.getElementById('sell-container').innerHTML = `
    <div class="notice-bar">
      A Seller or Dealer / Agent account is required to list a car.
      <a href="register.html?role=seller&redirect=sell.html">Register as a Seller</a>
      or
      <a href="register.html?role=dealer&redirect=sell.html">Register as a Dealer / Agent</a>.
    </div>
  `;
} else {
  initializeSellForm();
}

function initializeSellForm() {
  const catSelect = document.getElementById('v-category');
  function populateCategoryOptions() {
    const selected = catSelect.value;
    catSelect.innerHTML = '';
    VEHICLE_CATEGORIES.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = getLang() === 'ar' ? cat.nameAr : cat.name;
      catSelect.appendChild(opt);
    });
    catSelect.value = selected;
  }
  populateCategoryOptions();
  window.addEventListener('langChanged', populateCategoryOptions);

  const photoInput = document.getElementById('v-photos');
  const photoPreview = document.getElementById('photo-preview');
  const docInput = document.getElementById('v-docs');
  const docList = document.getElementById('doc-list');

  const MAX_IMG_BYTES = 5 * 1024 * 1024;
  const MAX_DOC_BYTES = 10 * 1024 * 1024;

  photoInput.addEventListener('change', () => {
    photoPreview.innerHTML = '';
    Array.from(photoInput.files).forEach((file) => {
      if (file.size > MAX_IMG_BYTES) {
        showToast(`${file.name} exceeds 5 MB limit and was skipped.`);
        return;
      }
      const url = URL.createObjectURL(file);
      const div = document.createElement('div');
      div.className = 'preview-item';
      div.innerHTML = `<img src="${url}" alt="${escapeHTML(file.name)}" />`;
      photoPreview.appendChild(div);
    });
  });

  docInput.addEventListener('change', () => {
    docList.innerHTML = '';
    Array.from(docInput.files).forEach((file) => {
      if (file.size > MAX_DOC_BYTES) {
        showToast(`${file.name} exceeds 10 MB limit and was skipped.`);
        return;
      }
      const sizeKB = Math.round(file.size / 1024);
      const div = document.createElement('div');
      div.className = 'doc-pill';
      div.innerHTML = `<span>🔒 ${escapeHTML(file.name)}</span><span>${sizeKB} KB</span>`;
      docList.appendChild(div);
    });
  });

  function collectPayload(status) {
    return {
      id: `SUB-${Date.now()}`,
      status,
      submittedAt: new Date().toISOString(),
      make: document.getElementById('v-make').value.trim(),
      model: document.getElementById('v-model').value.trim(),
      year: Number(document.getElementById('v-year').value),
      category: document.getElementById('v-category').value,
      trim: document.getElementById('v-trim').value.trim(),
      engine: document.getElementById('v-engine').value.trim(),
      transmission: document.getElementById('v-transmission').value,
      fuel: document.getElementById('v-fuel').value,
      mileage: Number(document.getElementById('v-mileage').value),
      price: Number(document.getElementById('v-price').value),
      currency: document.getElementById('v-currency').value,
      negotiable: document.getElementById('v-negotiable').value,
      condition: document.getElementById('v-condition').value,
      accidentHistory: document.getElementById('v-accident').value,
      city: document.getElementById('v-city').value.trim(),
      country: document.getElementById('v-country').value.trim(),
      sellerType: document.getElementById('s-type').value,
      sellerName: document.getElementById('s-name').value.trim(),
      sellerPhone: document.getElementById('s-phone').value.trim(),
      sellerEmail: document.getElementById('s-email').value.trim(),
      photoCount: photoInput.files.length,
      docCount: docInput.files.length,
    };
  }

  function saveSubmission(payload) {
    const existing = JSON.parse(localStorage.getItem('alforsan_submissions') || '[]');
    existing.unshift(payload);
    localStorage.setItem('alforsan_submissions', JSON.stringify(existing));
  }

  document.getElementById('save-draft-btn').addEventListener('click', () => {
    const payload = collectPayload('Draft');
    saveSubmission(payload);
    showToast('Saved as Draft in your local submissions.');
  });

  document.getElementById('sell-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = collectPayload('Pending Review');
    saveSubmission(payload);

    document.getElementById('sell-container').innerHTML = `
      <div class="submission-success">
        <div style="font-size: 3rem; margin-bottom: 0.75rem;">✅</div>
        <h2>Advertisement Submitted for Review</h2>
        <p style="color: var(--color-text-muted); margin: 0.75rem auto 1.5rem; max-width: 520px;">
          Reference <strong>${escapeHTML(payload.id)}</strong> for your
          <strong>${escapeHTML(`${payload.year} ${payload.make} ${payload.model}`)}</strong>
          has been set to <strong>Pending Review</strong>. It will only appear publicly once approved by an ALFORSAN administrator.
        </p>
        <div style="display:flex; justify-content:center; gap:0.75rem; flex-wrap:wrap;">
          <a href="dashboard/seller.html" class="btn btn-dark">Go to Seller Dashboard</a>
          <a href="index.html" class="btn btn-outline">Back to Homepage</a>
        </div>
      </div>
    `;
  });
}