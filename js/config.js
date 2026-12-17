export const APP_CONFIG = {
  brandName: 'ALFORSAN',
  platformName: 'ALFORSAN CAR MARKETPLACE',
  supportEmail: 'support@alforsanmarketplace.com',
  whatsappNumber: '971500000000', // Replace with live WhatsApp number
  supabaseUrl: 'https://jziirpdicwuzpyrxgbyl.supabase.co',
  supabaseAnonKey: 'sb_publishable_OGJDSLFnPpBkSEzK_n7OhA_JZ0dTUdR',
};

export const CURRENCIES = {
  AED: { symbol: 'AED', rate: 1, label: 'AED' },
  USD: { symbol: '$', rate: 0.272, label: 'USD' },
  EUR: { symbol: '€', rate: 0.251, label: 'EUR' },
  GBP: { symbol: '£', rate: 0.214, label: 'GBP' },
  IQD: { symbol: 'IQD', rate: 356.5, label: 'IQD' },
};

export const VEHICLE_CATEGORIES = [
  { id: 'sedan', name: 'Sedan', nameAr: 'سيدان', icon: '🚗', image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=82' },
  { id: 'suv', name: 'SUV', nameAr: 'دفع رباعي', icon: '🚙', image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=82' },
  { id: 'hatchback', name: 'Hatchback', nameAr: 'هاتشباك', icon: '🚘', image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=82' },
  { id: 'coupe', name: 'Coupe', nameAr: 'كوبيه', icon: '🏎️', image: 'https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=900&q=82' },
  { id: 'convertible', name: 'Convertible', nameAr: 'مكشوفة', icon: '🌞', image: 'https://images.unsplash.com/photo-1515569067071-ec3b51335dd0?auto=format&fit=crop&w=900&q=82' },
  { id: 'sports', name: 'Sports Cars', nameAr: 'سيارات رياضية', icon: '🏁', image: 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=900&q=82' },
  { id: 'luxury', name: 'Luxury Cars', nameAr: 'سيارات فاخرة', icon: '👑', image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=900&q=82' },
  { id: 'pickup', name: 'Pickup Trucks', nameAr: 'بيك أب', icon: '🛻', image: 'https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&w=900&q=82' },
  { id: 'van', name: 'Vans', nameAr: 'فان', icon: '🚐', image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=82' },
  { id: 'electric', name: 'Electric Vehicles', nameAr: 'كهربائية', icon: '⚡', image: 'https://images.unsplash.com/photo-1592833159155-c62df1b65634?auto=format&fit=crop&w=900&q=82' },
  { id: 'hybrid', name: 'Hybrid Vehicles', nameAr: 'هجينة', icon: '🔋', image: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&w=900&q=82' },
  { id: 'commercial', name: 'Commercial', nameAr: 'تجارية', icon: '🚚', image: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=900&q=82' },
];