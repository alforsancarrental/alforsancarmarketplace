-- Helper function to check if current user is an admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

-- Enable RLS on all sensitive tables
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.vehicles enable row level security;
alter table public.vehicle_images enable row level security;
alter table public.vehicle_documents enable row level security;
alter table public.listing_reviews enable row level security;
alter table public.favourites enable row level security;
alter table public.vehicle_enquiries enable row level security;
alter table public.reported_listings enable row level security;
alter table public.notifications enable row level security;

-- Profiles
create policy "Users view own profile or admins view all"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

-- Users can verify their own assigned roles
create policy "Users view own roles"
  on public.user_roles for select
  using (user_id = auth.uid() or public.is_admin());

create policy "Users update own profile"
  on public.profiles for update
  using (id = auth.uid());

-- Vehicles: Public sees ONLY published listings
create policy "Public views published vehicles"
  on public.vehicles for select
  using (status = 'published' or seller_id = auth.uid() or public.is_admin());

-- Sellers can only insert as draft or pending_review
create policy "Sellers insert own pending listings"
  on public.vehicles for insert
  with check (
    seller_id = auth.uid()
    and status in ('draft', 'pending_review')
  );

-- Sellers update own non-published listings; only admin can approve/publish
create policy "Sellers update own listings"
  on public.vehicles for update
  using (seller_id = auth.uid() or public.is_admin())
  with check (
    public.is_admin()
    or (seller_id = auth.uid() and status not in ('approved', 'published', 'suspended'))
  );

-- Vehicle Images: readable if listing is published/owned/admin
create policy "Read vehicle images"
  on public.vehicle_images for select
  using (
    exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id
      and (v.status = 'published' or v.seller_id = auth.uid() or public.is_admin())
    )
  );

create policy "Insert own vehicle images"
  on public.vehicle_images for insert
  with check (
    exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id and v.seller_id = auth.uid()
    )
  );

-- Private Documents: ONLY owner or admin
create policy "Read own or admin documents"
  on public.vehicle_documents for select
  using (owner_id = auth.uid() or public.is_admin());

create policy "Insert own documents"
  on public.vehicle_documents for insert
  with check (owner_id = auth.uid());

-- Admin Listing Reviews
create policy "Admins manage reviews"
  on public.listing_reviews for all
  using (public.is_admin());

create policy "Sellers read own listing reviews"
  on public.listing_reviews for select
  using (
    exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id and v.seller_id = auth.uid()
    )
  );

-- Favourites
create policy "Users manage own favourites"
  on public.favourites for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Enquiries
create policy "Anyone can submit enquiry"
  on public.vehicle_enquiries for insert
  with check (true);

create policy "Buyers, sellers, and admins view relevant enquiries"
  on public.vehicle_enquiries for select
  using (buyer_id = auth.uid() or seller_id = auth.uid() or public.is_admin());

-- Notifications
create policy "Users view own notifications"
  on public.notifications for select
  using (user_id = auth.uid());