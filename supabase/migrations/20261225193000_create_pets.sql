-- Phase 4: Multiple Pet Profiles
create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  species text not null check (species in ('dog','cat','bird','rabbit','hamster','fish','reptile','amphibian','other')),
  breed text not null default '',
  custom_breed text,
  birth_date date,
  approximate_age text,
  sex text not null default 'unknown' check (sex in ('male','female','unknown')),
  weight_kg numeric(7,3) check (weight_kg is null or weight_kg between 0 and 1000),
  weight_unit text not null default 'kg' check (weight_unit in ('kg','lb')),
  photo_url text check (photo_url is null or photo_url = owner_id::text || '/' || id::text),
  adoption_date date,
  allergies text[] not null default '{}',
  existing_conditions text[] not null default '{}',
  neutering_status text not null default 'unknown' check (neutering_status in ('neutered','not_neutered','unknown')),
  vaccination_history jsonb not null default '[]'::jsonb,
  notes text not null default '',
  is_archived boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.pets enable row level security;

drop policy if exists "Users can view own pets" on public.pets;
create policy "Users can view own pets" on public.pets for select to authenticated
  using (auth.uid() = owner_id);
drop policy if exists "Users can insert own pets" on public.pets;
create policy "Users can insert own pets" on public.pets for insert to authenticated
  with check (auth.uid() = owner_id);
drop policy if exists "Users can update own pets" on public.pets;
create policy "Users can update own pets" on public.pets for update to authenticated
  using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "Users can delete own pets" on public.pets;
create policy "Users can delete own pets" on public.pets for delete to authenticated
  using (auth.uid() = owner_id);

grant select, insert, update, delete on public.pets to authenticated;
create index if not exists pets_by_owner on public.pets(owner_id, created_at desc);

create or replace function public.touch_pet()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists pets_set_updated_at on public.pets;
create trigger pets_set_updated_at before update on public.pets
  for each row execute function public.touch_pet();

alter table public.profiles add column if not exists active_pet_id uuid references public.pets(id) on delete set null;

-- A foreign key alone would accept another user's pet ID.
drop policy if exists "Active pet belongs to profile" on public.profiles;
create policy "Active pet belongs to profile" on public.profiles
  as restrictive for all to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and (active_pet_id is null or exists (
    select 1 from public.pets p where p.id = active_pet_id
      and p.owner_id = auth.uid() and not p.is_archived
  )));

create or replace function public.clear_archived_pet()
returns trigger language plpgsql set search_path = '' as $$
begin
  update public.profiles set active_pet_id = null
    where id = new.owner_id and active_pet_id = new.id;
  return new;
end;
$$;
drop trigger if exists clear_archived_pet on public.pets;
create trigger clear_archived_pet after update of is_archived on public.pets
  for each row when (new.is_archived) execute function public.clear_archived_pet();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pet-photos','pet-photos',false,5242880,array['image/jpeg','image/png','image/webp','image/heic','image/heif'])
on conflict (id) do update set public=false, file_size_limit=5242880,
  allowed_mime_types=array['image/jpeg','image/png','image/webp','image/heic','image/heif'];

drop policy if exists "Users can view own pet photos" on storage.objects;
create policy "Users can view own pet photos" on storage.objects for select to authenticated
  using (bucket_id='pet-photos' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Users can upload own pet photos" on storage.objects;
create policy "Users can upload own pet photos" on storage.objects for insert to authenticated
  with check (bucket_id='pet-photos' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Users can update own pet photos" on storage.objects;
create policy "Users can update own pet photos" on storage.objects for update to authenticated
  using (bucket_id='pet-photos' and (storage.foldername(name))[1]=auth.uid()::text)
  with check (bucket_id='pet-photos' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Users can delete own pet photos" on storage.objects;
create policy "Users can delete own pet photos" on storage.objects for delete to authenticated
  using (bucket_id='pet-photos' and (storage.foldername(name))[1]=auth.uid()::text);

notify pgrst, 'reload schema';
