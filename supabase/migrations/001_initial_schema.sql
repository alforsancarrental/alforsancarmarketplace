-- Enable UUID extension
create extension if not exists "pgcrypto";

-- Listing Status Enum
create type public.listing_status as enum (
  'draft',
  'pending_review',
  'under_review',
  'additional_info_required',
  'approved',
  'rejected',
  'published',
  'suspended',
  'sold',
  'expired',
  'archived'
);

-- User Role Enum
create type public.app_role as enum ('buyer', 'seller', 'dealer', 'admin');

-- 1. Profiles & Roles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text,
  avatar_url text,
  country text default 'United Arab Emirates',
  city text,
  is_verified boolean default false,
  is_suspended boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  assigned_at timestamptz default now(),
  unique(user_id, role)
);

-- 2. Seller, Dealer & Buyer Profiles
create table public.seller_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  preferred_contact text default 'whatsapp',
  verification_status text default 'pending',
  total_listings int default 0,
  updated_at timestamptz default now()
);

create table public.dealer_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  company_name text not null,
  trade_licence_no text,
  trade_licence_doc_path text,
  showroom_address text,
  is_premium boolean default false,
  verification_status text default 'pending',
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  created_at timestamptz default now()
);

create table public.buyer_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  preferred_currency text default 'AED',
  created_at timestamptz default now()
);

-- 3. Vehicle Categories
create table public.vehicle_categories (
  id text primary key,
  name_en text not null,
  name_ar text not null,
  icon text,
  sort_order int default 0
);

insert into public.vehicle_categories (id, name_en, name_ar, icon, sort_order) values
  ('sedan', 'Sedan', 'سيدان', '🚗', 1),
  ('suv', 'SUV', 'دفع رباعي', '🚙', 2),
  ('hatchback', 'Hatchback', 'هاتشباك', '🚘', 3),
  ('coupe', 'Coupe', 'كوبيه', '🏎️', 4),
  ('convertible', 'Convertible', 'مكشوفة', '🌞', 5),
  ('sports', 'Sports Cars', 'سيارات رياضية', '🏁', 6),
  ('luxury', 'Luxury Cars', 'سيارات فاخرة', '👑', 7),
  ('pickup', 'Pickup Trucks', 'بيك أب', '🛻', 8),
  ('van', 'Vans', 'فان', '🚐', 9),
  ('electric', 'Electric Vehicles', 'كهربائية', '⚡', 10),
  ('hybrid', 'Hybrid Vehicles', 'هجينة', '🔋', 11),
  ('commercial', 'Commercial', 'تجارية', '🚚', 12)
on conflict (id) do nothing;

-- 4. Vehicles & Media
create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null default ('AF-' || substr(gen_random_uuid()::text, 1, 8)),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  seller_type text not null check (seller_type in ('private', 'dealer')),
  category_id text references public.vehicle_categories(id),
  make text not null,
  model text not null,
  year int not null check (year between 1950 and 2028),
  trim text,
  engine text,
  transmission text not null,
  fuel_type text not null,
  mileage int not null default 0,
  exterior_color text,
  interior_color text,
  seats int default 5,
  doors int default 4,
  regional_specs text default 'GCC',
  asking_price numeric(14,2) not null,
  currency text not null default 'AED',
  is_negotiable boolean default true,
  finance_status text,
  condition text not null check (condition in ('New', 'Used')),
  accident_history text,
  service_history text,
  ownership_info text,
  damage_declaration text,
  description text,
  country text not null default 'United Arab Emirates',
  city text not null,
  area text,
  status public.listing_status not null default 'pending_review',
  is_featured boolean default false,
  views_count int default 0,
  published_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.vehicle_images (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  storage_path text not null,
  image_type text default 'exterior',
  is_cover boolean default false,
  sort_order int default 0,
  created_at timestamptz default now()
);

create table public.vehicle_features (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  feature_name text not null
);

-- Private Documents (NEVER exposed publicly)
create table public.vehicle_documents (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  doc_type text not null,
  storage_path text not null,
  uploaded_at timestamptz default now()
);

-- 5. Admin Review & Audit Trail
create table public.listing_reviews (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id),
  decision public.listing_status not null,
  internal_notes text,
  seller_feedback text,
  created_at timestamptz default now()
);

create table public.listing_status_history (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  old_status public.listing_status,
  new_status public.listing_status not null,
  changed_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

-- 6. Engagement: Favourites, Enquiries, Reports
create table public.favourites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, vehicle_id)
);

create table public.vehicle_enquiries (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  buyer_id uuid references public.profiles(id),
  seller_id uuid not null references public.profiles(id),
  sender_name text not null,
  sender_email text not null,
  sender_phone text,
  message text not null,
  created_at timestamptz default now()
);

create table public.reported_listings (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  reporter_id uuid references public.profiles(id),
  reason text not null,
  details text,
  status text default 'open',
  created_at timestamptz default now()
);

-- 7. Monetisation & Advertising
create table public.advertising_packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10,2) not null default 0,
  currency text default 'AED',
  duration_days int not null default 30,
  max_listings int default 1,
  is_featured boolean default false,
  target_role text default 'seller',
  is_active boolean default true
);

create table public.seller_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  package_id uuid not null references public.advertising_packages(id),
  status text default 'active',
  starts_at timestamptz default now(),
  ends_at timestamptz not null
);

create table public.advertising_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  package_id uuid references public.advertising_packages(id),
  amount numeric(10,2) not null,
  currency text default 'AED',
  payment_status text default 'pending',
  provider_ref text,
  created_at timestamptz default now()
);

-- 8. Notifications, Settings & Audit Logs
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  is_read boolean default false,
  created_at timestamptz default now()
);

create table public.company_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text,
  entity_id text,
  metadata jsonb,
  created_at timestamptz default now()
);

-- Performance Indexes
create index idx_vehicles_status on public.vehicles(status);
create index idx_vehicles_category on public.vehicles(category_id);
create index idx_vehicles_make_model on public.vehicles(make, model);
create index idx_vehicles_price on public.vehicles(asking_price);
create index idx_vehicles_seller on public.vehicles(seller_id);
create index idx_enquiries_seller on public.vehicle_enquiries(seller_id);