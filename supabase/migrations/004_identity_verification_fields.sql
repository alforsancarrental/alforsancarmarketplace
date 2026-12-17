do $$
begin
  if to_regclass('public.profiles') is null then
    raise exception 'profiles table does not exist. Run migration 001_initial_schema.sql first.';
  end if;
end;
$$;

alter table public.profiles
  add column if not exists nationality text,
  add column if not exists residence_country text,
  add column if not exists id_type text,
  add column if not exists id_front_path text,
  add column if not exists id_back_path text,
  add column if not exists passport_path text,
  add column if not exists identity_verified boolean not null default false;

alter table public.profiles
  drop constraint if exists profiles_id_type_check;

alter table public.profiles
  add constraint profiles_id_type_check
  check (id_type is null or id_type in ('passport', 'driving-license', 'national-id'));
