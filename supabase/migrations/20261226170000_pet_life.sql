begin;
-- Private journal and supporting files. Contents never become public by sharing a pet.
create table if not exists public.pet_journal(
 id uuid primary key default gen_random_uuid(),
 pet_id uuid not null references public.pets(id) on delete cascade,
 kind text not null check(kind in ('Growth','Paw','Sound','Document','Stock','Budget','Trip','Season','Behaviour','Contact','Plan','Conversation','Milestone','Preferences')),
 label text not null check(length(trim(label)) between 1 and 240),
 details jsonb not null default '{}' check(jsonb_typeof(details)='object' and pg_column_size(details)<65536),
 file_path text,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create index if not exists journal_pet on public.pet_journal(pet_id,created_at desc);
alter table public.pet_journal enable row level security;
revoke all on public.pet_journal from public,anon,authenticated;
grant select,delete,insert(pet_id,kind,label,details,file_path),update(details,label) on public.pet_journal to authenticated;
drop policy if exists journal_owner on public.pet_journal;
create policy journal_owner on public.pet_journal to authenticated
 using(exists(select from public.pets p where p.id=pet_id and p.owner_id=auth.uid()))
 with check((file_path is null or split_part(file_path,'/',1)=auth.uid()::text)
 and exists(select from public.pets p where p.id=pet_id and p.owner_id=auth.uid() and not p.is_archived));
drop trigger if exists journal_stamp on public.pet_journal;
create trigger journal_stamp before update on public.pet_journal for each row execute function public.touch_pet();
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('pet-journal','pet-journal',false,8388608,array['image/jpeg','image/png','image/webp','application/pdf','audio/webm','audio/mp4','audio/ogg'])
on conflict (id) do update set name=excluded.name,public=false,file_size_limit=8388608,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists journal_files on storage.objects;
create policy journal_files on storage.objects to authenticated
 using(bucket_id='pet-journal' and (storage.foldername(name))[1]=auth.uid()::text)
 with check(bucket_id='pet-journal' and (storage.foldername(name))[1]=auth.uid()::text);

-- An owner gives a single-use code directly to the intended recipient.
create table if not exists public.care_passes(
 id uuid primary key default gen_random_uuid(),
 pet_id uuid not null references public.pets on delete cascade,
 member_id uuid references auth.users on delete cascade,
 permission text not null check(permission in ('viewer','caretaker')),
 instructions text not null default '' check(length(instructions)<=600),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null check(expires_at>created_at and expires_at<=created_at+interval '366 days'),
 accepted_at timestamptz
);
create index if not exists pass_member on public.care_passes(member_id,expires_at);
create index if not exists pass_pet on public.care_passes(pet_id);
alter table public.care_passes enable row level security;
revoke all on public.care_passes from public,anon,authenticated;
grant select,delete,insert(pet_id,permission,instructions,expires_at) on public.care_passes to authenticated;
drop policy if exists manage_pass on public.care_passes;
create policy manage_pass on public.care_passes to authenticated
 using((member_id=auth.uid() and expires_at>now()) or exists(select from public.pets p where p.id=pet_id and p.owner_id=auth.uid()))
 with check(exists(select from public.pets p where p.id=pet_id and p.owner_id=auth.uid() and not p.is_archived));

create or replace function public.accept_care_pass(code uuid) returns boolean language sql security definer set search_path='' as $$
 with claimed as (update public.care_passes s set member_id=auth.uid(),accepted_at=now()
 where s.id=code and s.member_id is null and s.expires_at>now() and auth.uid() is not null
 and exists(select from public.pets p where p.id=s.pet_id and p.owner_id<>auth.uid() and not p.is_archived) returning 1)
 select exists(select from claimed)
$$;
-- Only share a pet's name, species and explicitly assigned care. Never share the full medical profile.
alter table public.care_events add column if not exists assigned_pass uuid references public.care_passes(id) on delete set null,
 add column if not exists completed_by uuid references auth.users on delete set null;
create index if not exists care_assignment on public.care_events(assigned_pass);
grant update(assigned_pass) on public.care_events to authenticated;
create or replace function public.check_assignment() returns trigger language plpgsql set search_path='' as $$
begin
 if new.assigned_pass is not null and not exists(select from public.care_passes s where s.id=new.assigned_pass and s.pet_id=new.pet_id and s.expires_at>now()) then
   raise exception 'Invalid assignment';
 end if;
 if tg_op='INSERT' or new.completed_at is distinct from old.completed_at then
   new.completed_by:=case when new.completed_at is null then null else auth.uid() end;
 end if;
 return new;
end $$;
drop trigger if exists validate_assignment on public.care_events;
create trigger validate_assignment before insert or update of assigned_pass,pet_id,completed_at on public.care_events for each row execute function public.check_assignment();

create or replace function public.shared_tasks() returns table(pass_id uuid,pet_name text,species text,permission text,instructions text,expires_at timestamptz,event_id uuid,kind text,title text,due_at timestamptz,completed_at timestamptz)
language sql stable security definer set search_path='' as $$
 select s.id,p.name,p.species,s.permission,s.instructions,s.expires_at,e.id,e.kind,e.title,e.due_at,e.completed_at
 from public.care_passes s join public.pets p on p.id=s.pet_id
 left join public.care_events e on e.assigned_pass=s.id and e.pet_id=s.pet_id
 where s.member_id=auth.uid() and s.expires_at>now() and not p.is_archived order by e.due_at
$$;
create or replace function public.finish_assignment(task_id uuid,expected_due timestamptz) returns boolean language sql security definer set search_path='' as $$
 with finished as (update public.care_events e set completed_at=now()
 from public.care_passes s join public.pets p on p.id=s.pet_id
 where e.id=task_id and e.assigned_pass=s.id and e.pet_id=s.pet_id and s.member_id=auth.uid()
 and s.permission='caretaker' and s.expires_at>now() and not p.is_archived
 and e.due_at=expected_due and e.completed_at is null returning 1)
 select exists(select from finished)
$$;
revoke all on function public.accept_care_pass(uuid),public.shared_tasks(),public.finish_assignment(uuid,timestamptz) from public,anon,authenticated;
grant execute on function public.accept_care_pass(uuid),public.shared_tasks(),public.finish_assignment(uuid,timestamptz) to authenticated;

-- Signed-in board. No contact field, profile join or precise coordinates.
create table if not exists public.pet_board(
 id uuid primary key default gen_random_uuid(), author uuid not null default auth.uid() references auth.users on delete cascade,
 category text not null check(category in ('Story','Adoption','Foster','Rescue','Lost','Found','Playdate','Sitting')),
 species text not null check(length(species) between 1 and 32),
 area text not null default '' check(length(area)<=60),
 body text not null check(length(trim(body)) between 1 and 800),
 hidden boolean not null default false,created_at timestamptz not null default now()
);
create index if not exists board_recent on public.pet_board(created_at desc);
create index if not exists board_author on public.pet_board(author,created_at);
create table if not exists public.board_actions(
 id uuid primary key default gen_random_uuid(),author uuid not null default auth.uid() references auth.users on delete cascade,
 post_id uuid not null references public.pet_board on delete cascade,
 action text not null check(action in ('Comment','Like','Save','Report')),
 body text not null default '' check(length(body)<=400 and (action not in ('Comment','Report') or length(trim(body))>0)),
 created_at timestamptz not null default now()
);
create unique index if not exists single_action on public.board_actions(author,post_id,action) where action<>'Comment';
create index if not exists post_actions on public.board_actions(post_id,created_at);
create table if not exists public.board_blocks(
 id uuid primary key default gen_random_uuid(),author uuid not null default auth.uid() references auth.users on delete cascade,
 blocked uuid not null references auth.users on delete cascade,created_at timestamptz not null default now(),unique(author,blocked),check(author<>blocked)
);
alter table public.pet_board enable row level security;
alter table public.board_actions enable row level security;
alter table public.board_blocks enable row level security;
revoke all on public.pet_board,public.board_actions,public.board_blocks from public,anon,authenticated;
grant select,delete on public.pet_board,public.board_actions,public.board_blocks to authenticated;
grant insert(category,species,area,body) on public.pet_board to authenticated;
grant insert(post_id,action,body) on public.board_actions to authenticated;
grant insert(blocked) on public.board_blocks to authenticated;
drop policy if exists my_blocks on public.board_blocks;
create policy my_blocks on public.board_blocks to authenticated using(author=auth.uid()) with check(author=auth.uid());
drop policy if exists read_board on public.pet_board;
create policy read_board on public.pet_board for select to authenticated using(not hidden and not exists(select from public.board_blocks b where b.author=auth.uid() and b.blocked=pet_board.author));
drop policy if exists add_post on public.pet_board;
create policy add_post on public.pet_board for insert to authenticated with check(author=auth.uid());
drop policy if exists remove_post on public.pet_board;
create policy remove_post on public.pet_board for delete to authenticated using(author=auth.uid());
drop policy if exists read_actions on public.board_actions;
create policy read_actions on public.board_actions for select to authenticated using(author=auth.uid() or (action in ('Comment','Like') and exists(select from public.pet_board p where p.id=post_id) and not exists(select from public.board_blocks b where b.blocked=board_actions.author and b.author=auth.uid())));
drop policy if exists add_action on public.board_actions;
create policy add_action on public.board_actions for insert to authenticated with check(author=auth.uid() and exists(select from public.pet_board p where p.id=post_id));
drop policy if exists remove_action on public.board_actions;
create policy remove_action on public.board_actions for delete to authenticated using(author=auth.uid());
create or replace function public.limit_board() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if (select count(*) from public.pet_board where author=new.author and created_at>now()-interval '5 minutes')+
 (select count(*) from public.board_actions where author=new.author and created_at>now()-interval '5 minutes')>=25 then raise exception 'Slow down'; end if;
 return new;
end $$;
drop trigger if exists limit_posts on public.pet_board;
create trigger limit_posts before insert on public.pet_board for each row execute function public.limit_board();
drop trigger if exists limit_actions on public.board_actions;
create trigger limit_actions before insert on public.board_actions for each row execute function public.limit_board();
create table if not exists public.care_alerts(
 id uuid primary key default gen_random_uuid(),
 event_id uuid not null references public.care_events on delete cascade,
 due_at timestamptz not null,stage text not null check(stage in ('Tomorrow','Due','Overdue')),
 created_at timestamptz not null default now(),read_at timestamptz,
 unique(event_id,due_at,stage)
);
alter table public.care_alerts enable row level security;
revoke all on public.care_alerts from public,anon,authenticated;
grant select,update(read_at) on public.care_alerts to authenticated;
drop policy if exists own_alert on public.care_alerts;
create policy own_alert on public.care_alerts to authenticated using(exists(select from public.care_events e join public.pets p on p.id=e.pet_id where e.id=event_id and p.owner_id=auth.uid()));
create index if not exists care_pending on public.care_events(due_at) where completed_at is null;
create or replace function public.queue_care_alerts() returns void language sql security definer set search_path='' as $$
 insert into public.care_alerts(event_id,due_at,stage)
 select e.id,e.due_at,case when e.due_at>now() then 'Tomorrow' when e.due_at<=now()-interval '1 day' then 'Overdue' else 'Due' end
 from public.care_events e join public.pets p on p.id=e.pet_id
 where e.completed_at is null and not p.is_archived and e.due_at<=now()+interval '1 day'
 and (e.due_at<=now() or e.kind in ('Vaccination','Deworming','Vet visit','Medication'))
 on conflict do nothing
$$;
revoke all on function public.queue_care_alerts(),public.limit_board(),public.check_assignment() from public,anon,authenticated;
-- PGlite has no pg_cron. On Supabase install and schedule under the migration role.
do $$
begin
 if exists(select from pg_available_extensions where name='pg_cron') then
   create extension if not exists pg_cron;
   perform cron.schedule('petepet-care-alerts','*/5 * * * *','select public.queue_care_alerts()');
 end if;
end $$;
notify pgrst,'reload schema';
commit;
