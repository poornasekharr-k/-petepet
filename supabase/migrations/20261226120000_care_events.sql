begin;
create table public.care_events (
 id uuid primary key default gen_random_uuid(),
 pet_id uuid not null references public.pets on delete cascade,
 kind text not null check(kind in ('Vaccination','Deworming','Medication','Vet visit','Weight','Symptoms','Sleep','Meal','Water','Grooming','Activity','Training','Habitat','Expense','Memory','Task')),
 title text not null check(length(btrim(title)) between 1 and 240),
 due_at timestamptz not null,
 completed_at timestamptz check(completed_at <= now()),
 amount numeric(12,2) check(amount>0),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check ((kind in ('Expense','Weight','Water','Activity','Sleep')) = (amount is not null)),
 unique(pet_id,kind,title,due_at)
);
create index care_calendar on public.care_events(pet_id,due_at);
alter table public.care_events enable row level security;
revoke all on public.care_events from public,anon,authenticated;
grant select,insert,delete,update(due_at,completed_at) on public.care_events to authenticated;
create policy owner_care on public.care_events for all to authenticated
 using(exists(select from public.pets p where p.id=pet_id and p.owner_id=auth.uid()))
 with check(exists(select from public.pets p where p.id=pet_id and p.owner_id=auth.uid() and not p.is_archived));
create trigger touch_care before update on public.care_events for each row execute function public.touch_pet();
notify pgrst,'reload schema';
commit;
