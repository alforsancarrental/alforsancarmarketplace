import { CURRENCIES } from './config.js';
import { DEMO_VEHICLES } from './mock-data.js';

const SUBMISSIONS_KEY = 'alforsan_submissions';
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80';

function toAED(amount, currency = 'AED') {
  const num = Number(amount || 0);
  const cfg = CURRENCIES[currency];
  if (!cfg || currency === 'AED' || !cfg.rate) return num;
  return Math.round(num / cfg.rate);
}

export function getPublishedVehicles() {
  let submissions = [];
  try {
    submissions = JSON.parse(localStorage.getItem(SUBMISSIONS_KEY) || '[]');
  } catch {
    submissions = [];
  }

  // Strictly enforce admin approval: ONLY 'Published' submissions become public
  const approvedPublic = submissions
    .filter((item) => item && item.status === 'Published')
    .map((item) => {
      const currency = item.currency || 'AED';
      const priceAED = item.priceAED || toAED(item.price, currency);
      const city = item.city || 'Dubai';
      const country = item.country || 'UAE';

      return {
        id: item.id,
        make: item.make || 'Vehicle',
        model: item.model || 'Model',
        year: Number(item.year) || 2024,
        category: item.category || 'sedan',
        priceAED,
        askingPrice: Number(item.price || priceAED),
        askingCurrency: currency,
        mileage: Number(item.mileage || 0),
        fuel: item.fuel || 'Petrol',
        transmission: item.transmission || 'Automatic',
        condition: item.condition || 'Used',
        location: `${city}, ${country}`,
        sellerType: item.sellerType === 'dealer' ? 'dealer' : 'private',
        sellerName: item.sellerName || 'ALFORSAN Seller',
        verified: item.sellerType === 'dealer',
        featured: Boolean(item.featured),
        image: item.image || FALLBACK_IMAGE,
        adminFeedback: item.adminFeedback || '',
      };
    });

  return [...approvedPublic, ...DEMO_VEHICLES];
}