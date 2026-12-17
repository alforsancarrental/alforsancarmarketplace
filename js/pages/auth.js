import { renderNavbar, renderFooter } from '../components.js';
import { getDashboardUrl, loginUser, registerUser } from '../auth.js';
import { showToast } from '../utils.js';

renderNavbar('login');
renderFooter();

const passwordInput = document.getElementById('login-password');
const passwordToggle = document.getElementById('password-toggle');

passwordToggle?.addEventListener('click', () => {
  const showPassword = passwordInput.type === 'password';
  passwordInput.type = showPassword ? 'text' : 'password';
  passwordToggle.textContent = showPassword ? 'Hide' : 'Show';
  passwordToggle.setAttribute('aria-label', showPassword ? 'Hide password' : 'Show password');
});

// Role tab switching on register.html
const roleTabs = document.querySelectorAll('.role-tab');
const regRoleInput = document.getElementById('reg-role');
const dealerFields = document.getElementById('dealer-fields');
const identityFields = document.getElementById('identity-fields');
const idType = document.getElementById('reg-id-type');
const passportUpload = document.getElementById('passport-upload');
const dualIdUpload = document.getElementById('dual-id-upload');
const passportInput = document.getElementById('reg-id-passport');
const frontInput = document.getElementById('reg-id-front');
const backInput = document.getElementById('reg-id-back');

function updateIdentityUploadRequirements() {
  if (!identityFields) return;
  const isPassport = idType?.value === 'passport';
  passportUpload?.classList.toggle('visible', isPassport);
  dualIdUpload?.classList.toggle('visible', Boolean(idType?.value) && !isPassport);
  if (passportInput) passportInput.required = isPassport;
  if (frontInput) frontInput.required = Boolean(idType?.value) && !isPassport;
  if (backInput) backInput.required = Boolean(idType?.value) && !isPassport;
}

idType?.addEventListener('change', updateIdentityUploadRequirements);

function selectRole(role) {
  if (!regRoleInput) return;
  regRoleInput.value = role;
  roleTabs.forEach((tab) => tab.classList.toggle('active', tab.dataset.role === role));
  if (dealerFields) {
    dealerFields.classList.toggle('visible', role === 'dealer');
  }
  if (identityFields) {
    const requiresIdentity = role === 'seller' || role === 'dealer';
    identityFields.classList.toggle('visible', requiresIdentity);
    identityFields.querySelectorAll('input, select').forEach((field) => {
      field.required = requiresIdentity && field.id !== 'reg-id-passport' && field.id !== 'reg-id-front' && field.id !== 'reg-id-back';
    });
    if (!requiresIdentity) {
      idType.value = '';
      [passportInput, frontInput, backInput].forEach((input) => {
        if (input) input.value = '';
      });
      updateIdentityUploadRequirements();
    }
  }
}

roleTabs.forEach((tab) => {
  tab.addEventListener('click', () => selectRole(tab.dataset.role));
});

const urlRole = new URLSearchParams(window.location.search).get('role');
if (urlRole && ['buyer', 'seller', 'dealer'].includes(urlRole)) {
  selectRole(urlRole);
}

const returnToSell = new URLSearchParams(window.location.search).get('redirect') === 'sell.html';
if (returnToSell) {
  const accountSwitchLink = document.querySelector('.auth-footer a');
  if (accountSwitchLink) {
    accountSwitchLink.href = document.getElementById('register-form')
      ? 'login.html?redirect=sell.html'
      : 'register.html?role=seller&redirect=sell.html';
  }
}

// Login Handler
document.getElementById('login-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const role = document.getElementById('login-role').value;

  try {
    const user = await loginUser({ email, password, role });
    const canSell = ['seller', 'dealer'].includes(user.role);
    showToast(returnToSell && !canSell
      ? 'A Seller or Dealer / Agent account is required to list a car.'
      : `Welcome back, ${user.fullName}!`);
    setTimeout(() => {
      window.location.href = returnToSell && canSell
        ? 'sell.html'
        : getDashboardUrl(user.role);
    }, 600);
  } catch (err) {
    showToast(err.message || 'Login failed. Please check your credentials.');
  }
});

// Register Handler
document.getElementById('register-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const role = regRoleInput.value;
  if (returnToSell && role === 'buyer') {
    showToast('Choose Seller or Dealer / Agent to continue to car listings.');
    return;
  }
  if ((role === 'seller' || role === 'dealer') && idType?.value) {
    updateIdentityUploadRequirements();
  }
  const selectedIdentityFiles = idType?.value === 'passport'
    ? [passportInput?.files?.[0]]
    : [frontInput?.files?.[0], backInput?.files?.[0]];
  if (selectedIdentityFiles.some((file) => file && file.size > 5 * 1024 * 1024)) {
    showToast('Each ID image must be 5 MB or smaller.');
    return;
  }
  const payload = {
    fullName: document.getElementById('reg-name').value.trim(),
    email: document.getElementById('reg-email').value.trim(),
    phone: document.getElementById('reg-phone').value.trim(),
    role,
    companyName: document.getElementById('reg-company')?.value.trim() || '',
    tradeLicence: document.getElementById('reg-licence')?.value.trim() || '',
    nationality: document.getElementById('reg-nationality')?.value.trim() || '',
    residenceCountry: document.getElementById('reg-country')?.value.trim() || '',
    idType: idType?.value || '',
    passportImage: passportInput?.files?.[0] || null,
    idFrontImage: frontInput?.files?.[0] || null,
    idBackImage: backInput?.files?.[0] || null,
    password: document.getElementById('reg-password').value,
  };

  try {
    const user = await registerUser(payload);
    showToast('Account created successfully!');
    setTimeout(() => {
      window.location.href = returnToSell && ['seller', 'dealer'].includes(user.role)
        ? 'sell.html'
        : getDashboardUrl(user.role);
    }, 600);
  } catch (err) {
    showToast(err.message || 'Registration failed.');
  }
});